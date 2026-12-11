import { supabase } from '../supabaseClient';

const BUCKET = 'product-images';


export function makeSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function addCategory(name) {
  const cleanName = name.trim();
  const slug = makeSlug(cleanName);
  if (!slug) throw new Error('Category name must contain letters or numbers.');

  const { error } = await supabase
    .from('categories')
    .insert({ name: cleanName, slug });

  if (error) {
    
    if (error.code === '23505') throw new Error('A category with this name already exists.');
    throw new Error(error.message);
  }
}

export async function addProduct(product, files) {
 
  const id = crypto.randomUUID();
  const { paths, urls } = await uploadImages(id, files);

  const { error } = await supabase
    .from('products')
    .insert({ id, ...product, images: urls });

  if (error) {
    await removeImages(paths); 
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
    .update({ ...product, images: [...kept, ...urls] })
    .eq('id', id)
    .select('id');

  if (error || !data || data.length === 0) {
    await removeImages(paths);
    throw new Error(error ? error.message : 'Could not update this product.');
  }

  await removeImagesByUrl(removed);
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

  await removeImagesByUrl(product?.images ?? []);
}

async function uploadImages(productId, files) {
  const paths = [];
  const urls = [];

  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const path = `${productId}/${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) {
      await removeImages(paths); 
      throw new Error(`Image upload failed: ${error.message}`);
    }

    paths.push(path);
    urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }

  return { paths, urls };
}

async function removeImages(paths) {
  if (paths.length > 0) await supabase.storage.from(BUCKET).remove(paths);
}

function pathFromUrl(url) {
  const marker = `/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

async function removeImagesByUrl(urls) {
  await removeImages(urls.map(pathFromUrl).filter(Boolean));
}