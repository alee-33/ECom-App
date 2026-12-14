import { supabase } from '../supabaseClient';
import { ensureSession, getUserId } from './authService';


export async function getCartItems() {
  const userId = await getUserId();
  if (!userId) return []; 

  const { data, error } = await supabase
    .from('cart_items')
    .select('id, product_id, quantity, products(id, name, price, stock, images)')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function addToCart(productId, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Invalid quantity.');

  const userId = await ensureSession(); 

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .maybeSingle();

  if (productError) throw new Error(productError.message);
  if (!product) throw new Error('This product is no longer available.');
  if (product.stock <= 0) throw new Error('This product is out of stock.');

  const { data: existing, error: existingError } = await supabase
    .from('cart_items')
    .select('quantity')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle();

  if (existingError) throw new Error(existingError.message);

  const finalQuantity = Math.min((existing?.quantity ?? 0) + quantity, product.stock);


  const { error } = await supabase
    .from('cart_items')
    .upsert(
      { user_id: userId, product_id: productId, quantity: finalQuantity },
      { onConflict: 'user_id,product_id' }
    );

  if (error) throw new Error(error.message);
  return finalQuantity;
}

export async function updateCartQuantity(productId, quantity) {
  if (quantity <= 0) {
    await removeCartItem(productId);
    return 0;
  }

  const userId = await getUserId();
  if (!userId) throw new Error('Your cart is empty.');

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .maybeSingle();

  if (productError) throw new Error(productError.message);
  if (!product) throw new Error('This product is no longer available.');
  if (product.stock <= 0) throw new Error('This product is out of stock.');

  const finalQuantity = Math.min(quantity, product.stock);

  const { error } = await supabase
    .from('cart_items')
    .update({ quantity: finalQuantity })
    .eq('user_id', userId)
    .eq('product_id', productId);

  if (error) throw new Error(error.message);
  return finalQuantity;
}

export async function removeCartItem(productId) {
  const userId = await getUserId();
  if (!userId) return;

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);

  if (error) throw new Error(error.message);
}

export async function clearCart() {
  const userId = await getUserId();
  if (!userId) return;

  const { error } = await supabase.from('cart_items').delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}

const PENDING_KEY = 'pendingCart';

export async function saveGuestCartForMerge() {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.user.is_anonymous) {
    localStorage.removeItem(PENDING_KEY);
    return;
  }

  const items = await getCartItems();
  if (items.length === 0) {
    localStorage.removeItem(PENDING_KEY);
    return;
  }

  localStorage.setItem(
    PENDING_KEY,
    JSON.stringify(items.map((item) => ({
      productId: item.product_id,
      quantity: item.quantity,
    })))
  );
}

export async function mergePendingCart() {
  const saved = localStorage.getItem(PENDING_KEY);
  if (!saved) return 0;
  localStorage.removeItem(PENDING_KEY);

  let items;
  try {
    items = JSON.parse(saved);
  } catch {
    return 0;
  }

  let merged = 0;
  for (const item of items) {
    try {
      await addToCart(item.productId, item.quantity);
      merged += 1;
    } catch {
      throw new Error("Cannot Be Merged");
    }
  }
  return merged;
}