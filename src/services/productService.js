import { supabase } from '../supabaseClient';

export const PAGE_SIZE = 12;

function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  if (error) throw new Error(error.message);
  return data;
}

function orderProducts(query, sort) {
  if (sort === 'oldest') query = query.order('created_at', { ascending: true });
  else if (sort === 'price_asc') query = query.order('price', { ascending: true });
  else if (sort === 'price_desc') query = query.order('price', { ascending: false });
  else if (sort === 'name_asc') query = query.order('name', { ascending: true });
  else if (sort === 'stock_asc') query = query.order('stock', { ascending: true });
  else query = query.order('created_at', { ascending: false });
  return query.order('id', { ascending: true });
}

async function fetchProductsPage(query, page, signal) {
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);
  if (signal) query = query.abortSignal(signal);

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return { items: data ?? [], count: count ?? 0 };
}

export async function getProductsPage({
  search = '',
  categoryId = '',
  sort = 'newest',
  page = 1,
  signal,
} = {}) {
  let query = supabase
    .from('products')
    .select('*, categories(name)', { count: 'exact' });

  const term = search.trim();
  if (term) query = query.ilike('name', `%${escapeLike(term)}%`);
  if (categoryId) query = query.eq('category_id', categoryId);
  query = orderProducts(query, sort);

  return fetchProductsPage(query, page, signal);
}

export async function getAdminProductsPage({
  search = '',
  categoryId = '',
  sort = 'newest',
  stock = 'all',
  featured = 'all',
  productId = '',
  page = 1,
  signal,
} = {}) {
  let query = supabase
    .from('products')
    .select('*, categories(name)', { count: 'exact' });

  if (productId) {
    query = query.eq('id', productId);
  } else {
    const term = search.trim();
    if (term) query = query.ilike('name', `%${escapeLike(term)}%`);
    if (categoryId) query = query.eq('category_id', categoryId);
    if (stock === 'out') query = query.eq('stock', 0);
    else if (stock === 'low') query = query.gte('stock', 1).lte('stock', 5);
    if (featured === 'only') query = query.eq('is_featured', true);
  }

  query = orderProducts(query, sort);
  return fetchProductsPage(query, page, signal);
}

export async function getProductSuggestions(search, { signal } = {}) {
  const term = search.trim();
  if (term.length < 2) return [];

  let query = supabase
    .from('products')
    .select('id, name')
    .ilike('name', `%${escapeLike(term)}%`)
    .order('name')
    .limit(5);

  if (signal) query = query.abortSignal(signal);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function getFeaturedProducts(limit = 8) {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data;
}


export async function getProductById(id) {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    if (error.code === '22P02') return null;
    throw new Error(error.message);
  }
  return data;
}

export async function getRelatedProducts(product) {
  let query = supabase
    .from('products')
    .select('*, categories(name)')
    .neq('id', product.id)
    .order('created_at', { ascending: false })
    .limit(4);

  if (product.category_id) query = query.eq('category_id', product.category_id);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}