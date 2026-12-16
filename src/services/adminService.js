import { supabase } from '../supabaseClient';
import { PAGE_SIZE } from './productService';

const BUCKET = 'product-images';
const CATEGORY_BUCKET = 'category-images';


export function makeSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}


export async function addCategory(name, imageFile) {
  const cleanName = name.trim();
  const slug = makeSlug(cleanName);
  if (!slug) throw new Error('Category name must contain letters or numbers.');
  if (!imageFile || imageFile.size === 0) throw new Error('Choose an image for the category.');

  const id = crypto.randomUUID();
  const safeName = imageFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  const path = `${id}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(CATEGORY_BUCKET)
    .upload(path, imageFile);
  if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`);

  const imageUrl = supabase.storage.from(CATEGORY_BUCKET).getPublicUrl(path).data.publicUrl;

  const { error } = await supabase
    .from('categories')
    .insert({ id, name: cleanName, slug, image_url: imageUrl });

  if (error) {
    await supabase.storage.from(CATEGORY_BUCKET).remove([path]); 
    if (error.code === '23505') throw new Error('A category with this name already exists.');
    throw new Error(error.message);
  }
}

export async function updateCategory(id, name, imageFile) {
  const cleanName = name.trim();
  const slug = makeSlug(cleanName);
  if (!slug) throw new Error('Category name must contain letters or numbers.');

  let currentImageUrl;
  let uploadedPath;
  let imageUrl;

  if (imageFile) {
    if (!imageFile.type.startsWith('image/')) throw new Error('Choose a valid image file.');
    if (imageFile.size === 0) throw new Error('Choose a non-empty image file.');
    if (imageFile.size > 5 * 1024 * 1024) throw new Error('The image must be 5 MB or smaller.');

    const { data: current, error: readError } = await supabase
      .from('categories')
      .select('image_url')
      .eq('id', id)
      .maybeSingle();

    if (readError) throw new Error(readError.message);
    if (!current) throw new Error('Category not found or you do not have permission to update it.');

    currentImageUrl = current.image_url;
    const safeName = imageFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    uploadedPath = `${id}/${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(CATEGORY_BUCKET)
      .upload(uploadedPath, imageFile);
    if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`);

    imageUrl = supabase.storage.from(CATEGORY_BUCKET).getPublicUrl(uploadedPath).data.publicUrl;
  }

  const updates = { name: cleanName, slug };
  if (imageFile) updates.image_url = imageUrl;

  const { data, error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select('id');

  if (error || !data?.length) {
    const message = error?.code === '23505'
      ? 'A category with this name already exists.'
      : error?.message ?? 'Category not found or you do not have permission to update it.';

    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage
        .from(CATEGORY_BUCKET)
        .remove([uploadedPath]);
      if (cleanupError) {
        throw new Error(`${message} Replacement image cleanup failed: ${cleanupError.message}`);
      }
    }

    throw new Error(message);
  }

  if (imageFile && currentImageUrl) {
    const marker = `/storage/v1/object/public/${CATEGORY_BUCKET}/`;
    const markerIndex = currentImageUrl.indexOf(marker);
    if (markerIndex !== -1) {
      const previousPath = decodeURIComponent(currentImageUrl.slice(markerIndex + marker.length));
      const { error: cleanupError } = await supabase.storage
        .from(CATEGORY_BUCKET)
        .remove([previousPath]);
      if (cleanupError) {
        throw new Error(`Category image was updated, but the previous image could not be removed: ${cleanupError.message}`);
      }
    }
  }
}

export async function addProduct(product, files) {
  const id = crypto.randomUUID();
  const { paths, urls } = await uploadImages(id, files);

  const { error } = await supabase
    .from('products')
    .insert({ id, ...product, images: urls });

  if (error) {
    try {
      await removeImages(paths);
    } catch (cleanupError) {
      console.warn('Product insert failed and uploaded image cleanup failed:', cleanupError);
    }
    throw new Error(error.message);
  }
}

export async function updateProduct(id, product, newFiles, removeUrls) {
  const { data: current, error: readError } = await supabase
    .from('products')
    .select('images')
    .eq('id', id)
    .maybeSingle();

  if (readError) throw new Error(readError.message);
  if (!current) throw new Error('This product no longer exists.');

  const kept = current.images.filter((url) => !removeUrls.includes(url));
  const removed = current.images.filter((url) => removeUrls.includes(url));

  const { paths, urls } = await uploadImages(id, newFiles);

  const { data, error } = await supabase
    .from('products')
    .update({ ...product, images: [...kept, ...urls], updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');

  if (error || !data || data.length === 0) {
    try {
      await removeImages(paths);
    } catch (cleanupError) {
      console.warn('Product update failed and uploaded image cleanup failed:', cleanupError);
    }
    throw new Error(error ? error.message : 'Could not update this product.');
  }

  try {
    await removeImagesByUrl(removed);
  } catch (cleanupError) {
    console.warn('Product was updated, but replaced images could not be removed:', cleanupError);
  }
}

export async function deleteProduct(id) {
  const { data: product, error: readError } = await supabase
    .from('products')
    .select('images')
    .eq('id', id)
    .maybeSingle();

  if (readError) throw new Error(readError.message);

  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error('Product not found, or you do not have permission to delete it.');
  }

  try {
    await removeImagesByUrl(product?.images ?? []);
  } catch (cleanupError) {
    console.warn('Product was deleted, but its images could not be removed:', cleanupError);
  }
}

export async function setProductsFeatured(ids, isFeatured) {
  if (!ids.length) return;
  const { data, error } = await supabase
    .from('products')
    .update({ is_featured: isFeatured, updated_at: new Date().toISOString() })
    .in('id', ids)
    .select('id');
  if (error) throw new Error(error.message);
  if ((data?.length ?? 0) !== ids.length) {
    throw new Error('Some selected products could not be updated.');
  }
}

export async function deleteProducts(ids) {
  if (!ids.length) return;
  if (ids.length > PAGE_SIZE) throw new Error(`Select no more than ${PAGE_SIZE} products.`);
  const { data: products, error: readError } = await supabase
    .from('products')
    .select('id, images')
    .in('id', ids);
  if (readError) throw new Error(readError.message);
  if ((products?.length ?? 0) !== ids.length) {
    throw new Error('Some selected products could not be read before deletion.');
  }

  const { data: deleted, error } = await supabase
    .from('products')
    .delete()
    .in('id', ids)
    .select('id');
  if (error) throw new Error(error.message);
  const deletedIds = new Set((deleted ?? []).map((product) => product.id));
  const deletedProducts = (products ?? []).filter((product) => deletedIds.has(product.id));
  try {
    await removeImagesByUrl(deletedProducts.flatMap((product) => product.images ?? []));
  } catch (cleanupError) {
    console.warn('Products were deleted, but their images could not be removed:', cleanupError);
  }
  if (deletedIds.size !== ids.length) {
    throw new Error('Some selected products could not be deleted.');
  }
}

async function uploadImages(productId, files) {
  const paths = [];
  const urls = [];

  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const path = `${productId}/${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) {
      try {
        await removeImages(paths);
      } catch (cleanupError) {
        console.warn('Product image upload failed and uploaded image cleanup failed:', cleanupError);
      }
      throw new Error(`Image upload failed: ${error.message}`);
    }

    paths.push(path);
    urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }

  return { paths, urls };
}

async function removeImages(paths) {
  if (!paths.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) throw new Error(`Could not remove product images: ${error.message}`);
}


function pathFromUrl(url) {
  const marker = `/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

async function removeImagesByUrl(urls) {
  await removeImages(urls.map(pathFromUrl).filter(Boolean));
}