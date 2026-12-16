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
let pendingCartMerge;
let pendingCartMergeGeneration = 0;

function readPendingCart() {
  const saved = localStorage.getItem(PENDING_KEY);
  if (!saved) return null;

  let pending;
  try {
    pending = JSON.parse(saved);
  } catch {
    throw new Error('The saved guest cart could not be read.');
  }

  if (Array.isArray(pending)) {
    pending = { version: 1, destinationUserId: null, sourceUserIds: [], items: pending };
  }
  if (!pending || pending.version !== 1 || !Array.isArray(pending.items)) {
    throw new Error('The saved guest cart has an invalid format.');
  }
  if (!Array.isArray(pending.sourceUserIds)) pending.sourceUserIds = [];
  if (!pending.destinationUserId) pending.destinationUserId = null;
  if (!pending.items.every((item) => (
    typeof item.productId === 'string'
    && Number.isInteger(item.quantity)
    && item.quantity > 0
    && (item.targetQuantity === undefined
      || (Number.isInteger(item.targetQuantity) && item.targetQuantity > 0))
  ))) {
    throw new Error('The saved guest cart contains invalid items.');
  }

  return pending;
}

function savePendingCart(pending) {
  localStorage.setItem(PENDING_KEY, JSON.stringify({ version: 1, ...pending }));
}

export async function saveGuestCartForMerge() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  const guestUser = data.session?.user;
  if (!guestUser?.is_anonymous) return;

  const cartItems = await getCartItems();
  if (cartItems.length === 0) return;

  const pending = readPendingCart();
  const newItems = cartItems.map((item) => ({
    productId: item.product_id,
    quantity: item.quantity,
  }));

  if (!pending) {
    savePendingCart({
      destinationUserId: null,
      sourceUserIds: [guestUser.id],
      items: newItems,
    });
    return;
  }

  if (pending.sourceUserIds.includes(guestUser.id)) {
    if (!pending.destinationUserId) {
      pending.items = newItems;
      savePendingCart(pending);
    }
    return;
  }

  if (pending.sourceUserIds.length === 0 && !pending.destinationUserId) return;

  pending.sourceUserIds.push(guestUser.id);
  pending.items.push(...newItems);
  savePendingCart(pending);
}

export async function mergePendingCart() {
  if (pendingCartMerge) return pendingCartMerge;
  const generation = pendingCartMergeGeneration;
  const mergePromise = performPendingCartMerge(generation);
  pendingCartMerge = mergePromise;
  try {
    return await mergePromise;
  } finally {
    if (pendingCartMerge === mergePromise) pendingCartMerge = null;
  }
}

export function clearPendingCart() {
  pendingCartMergeGeneration += 1;
  pendingCartMerge = null;
  localStorage.removeItem(PENDING_KEY);
}

function ensurePendingMergeActive(generation) {
  if (generation !== pendingCartMergeGeneration) {
    throw new Error('The saved guest cart merge was cancelled.');
  }
}

async function performPendingCartMerge(generation) {
  const pending = readPendingCart();
  if (!pending) return 0;

  const { data, error: sessionError } = await supabase.auth.getSession();
  ensurePendingMergeActive(generation);
  if (sessionError) throw new Error(sessionError.message);
  const user = data.session?.user;
  if (!user || user.is_anonymous) {
    throw new Error('Sign in before merging the saved guest cart.');
  }
  if (pending.destinationUserId && pending.destinationUserId !== user.id) {
    throw new Error('The saved guest cart is being merged into a different account.');
  }

  if (!pending.destinationUserId) {
    pending.destinationUserId = user.id;
    savePendingCart(pending);
  }

  let merged = 0;
  while (pending.items.length > 0) {
    const item = pending.items[0];
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('stock')
      .eq('id', item.productId)
      .maybeSingle();
    ensurePendingMergeActive(generation);
    if (productError) throw new Error(productError.message);
    if (!product) throw new Error('A product in the saved guest cart is no longer available.');
    if (product.stock <= 0) throw new Error('A product in the saved guest cart is out of stock.');

    if (item.targetQuantity === undefined) {
      const { data: existing, error: existingError } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', user.id)
        .eq('product_id', item.productId)
        .maybeSingle();
      ensurePendingMergeActive(generation);
      if (existingError) throw new Error(existingError.message);

      item.targetQuantity = Math.min(
        (existing?.quantity ?? 0) + item.quantity,
        product.stock,
      );
      savePendingCart(pending);
    } else if (item.targetQuantity > product.stock) {
      item.targetQuantity = product.stock;
      savePendingCart(pending);
    }

    const { error: upsertError } = await supabase
      .from('cart_items')
      .upsert(
        { user_id: user.id, product_id: item.productId, quantity: item.targetQuantity },
        { onConflict: 'user_id,product_id' },
      );
    ensurePendingMergeActive(generation);
    if (upsertError) throw new Error(upsertError.message);

    pending.items.shift();
    merged += 1;
    if (pending.items.length > 0) savePendingCart(pending);
  }

  ensurePendingMergeActive(generation);
  localStorage.removeItem(PENDING_KEY);
  return merged;
}