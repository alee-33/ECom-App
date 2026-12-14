import { supabase } from '../supabaseClient';

const AVATAR_BUCKET = 'avatars';

export async function getWishlist(userId) {
  const { data, error } = await supabase
    .from('wishlist_items')
    .select('product_id, created_at, products(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function addWishlistItem(userId, productId) {
  const { error } = await supabase
    .from('wishlist_items')
    .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });
  if (error) throw new Error(error.message);
}

export async function removeWishlistItem(userId, productId) {
  const { error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw new Error(error.message);
}

export async function getProductReviews(productId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, user_id, author_name, rating, comment, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  const average = data.length
    ? data.reduce((total, review) => total + review.rating, 0) / data.length
    : null;
  return { items: data, average };
}

export async function getCustomerReview(productId, userId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, comment')
    .eq('product_id', productId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function canReviewProduct(productId, userId) {
  const { data: orders, error: orderError } = await supabase
    .from('orders')
    .select('id')
    .eq('user_id', userId)
    .neq('status', 'cancelled');
  if (orderError) throw new Error(orderError.message);
  if (!orders.length) return false;

  const { data, error } = await supabase
    .from('order_items')
    .select('id')
    .eq('product_id', productId)
    .in('order_id', orders.map((order) => order.id))
    .limit(1);
  if (error) throw new Error(error.message);
  return data.length > 0;
}

export async function saveReview({ productId, userId, authorName, rating, comment }) {
  const { error } = await supabase
    .from('reviews')
    .upsert(
      {
        product_id: productId,
        user_id: userId,
        author_name: authorName || 'Customer',
        rating,
        comment: comment.trim() || null,
      },
      { onConflict: 'product_id,user_id' }
    );
  if (error) throw new Error(error.message);
}

export async function updateCustomerProfile({ userId, fullName, avatarFile, currentAvatarUrl }) {
  const cleanName = fullName.trim();
  if (!cleanName) throw new Error('Enter your name.');
  let avatarUrl;
  let uploadedPath;

  if (avatarFile) {
    if (!avatarFile.type.startsWith('image/')) throw new Error('Choose an image file for your avatar.');
    if (avatarFile.size > 5 * 1024 * 1024) throw new Error('Avatar images must be 5 MB or smaller.');
    const extension = avatarFile.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'image';
    uploadedPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(uploadedPath, avatarFile);
    if (uploadError) throw new Error(`Avatar upload failed: ${uploadError.message}`);
    avatarUrl = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(uploadedPath).data.publicUrl;
  }

  const update = { full_name: cleanName };
  if (avatarUrl) update.avatar_url = avatarUrl;
  const { data, error } = await supabase
    .from('profiles')
    .update(update)
    .eq('id', userId)
    .select('*')
    .maybeSingle();
  if (error) {
    if (uploadedPath) await supabase.storage.from(AVATAR_BUCKET).remove([uploadedPath]);
    throw new Error(error.message);
  }
  if (!data) {
    if (uploadedPath) await supabase.storage.from(AVATAR_BUCKET).remove([uploadedPath]);
    throw new Error('Your profile could not be updated.');
  }
  if (avatarUrl && currentAvatarUrl) {
    const marker = `/storage/v1/object/public/${AVATAR_BUCKET}/`;
    const index = currentAvatarUrl.indexOf(marker);
    if (index >= 0) {
      const oldPath = decodeURIComponent(currentAvatarUrl.slice(index + marker.length));
      await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
    }
  }
  return data;
}

export async function createOrder({ shipping, cardLast4 }) {
  const { data, error } = await supabase.rpc('checkout_order', {
    p_shipping_name: shipping.name,
    p_shipping_phone: shipping.phone,
    p_shipping_address: shipping.address,
    p_shipping_city: shipping.city,
    p_shipping_postal_code: shipping.postalCode,
    p_shipping_country: shipping.country,
    p_payment_last4: cardLast4,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function getCustomerOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function getAdminOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, profiles(full_name, email), order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function updateOrderStatus(id, status) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('Order not found or you do not have permission to update it.');
}

export async function getCustomers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, is_blocked, created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function setCustomerBlocked(id, isBlocked) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ is_blocked: isBlocked })
    .eq('id', id)
    .eq('role', 'customer')
    .select('id');
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('Customer not found or could not be updated.');
}

export async function getAdminDashboard() {
  const [ordersResult, itemsResult] = await Promise.all([
    supabase.from('orders').select('id, total, status, payment_status'),
    supabase.from('order_items').select('order_id, product_name, quantity'),
  ]);
  if (ordersResult.error) throw new Error(ordersResult.error.message);
  if (itemsResult.error) throw new Error(itemsResult.error.message);

  const revenueOrders = ordersResult.data.filter(
    (order) => order.payment_status === 'paid' && order.status !== 'cancelled'
  );
  const revenueOrderIds = new Set(revenueOrders.map((order) => order.id));
  const topProducts = new Map();
  for (const item of itemsResult.data) {
    if (!revenueOrderIds.has(item.order_id)) continue;
    const current = topProducts.get(item.product_name) ?? { name: item.product_name, quantity: 0 };
    current.quantity += item.quantity;
    topProducts.set(item.product_name, current);
  }

  return {
    totalOrders: ordersResult.data.length,
    totalRevenue: revenueOrders.reduce((total, order) => total + Number(order.total), 0),
    topProducts: [...topProducts.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
  };
}
