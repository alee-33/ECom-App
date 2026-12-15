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

export async function getProductsPage({
  search = '',
  categoryId = '',
  sort = 'newest',
  page = 0,
  signal,
} = {}) {
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  let query = supabase
    .from('products')
    .select('*, categories(name)', { count: 'exact' });

  const term = search.trim();
  if (term) query = query.ilike('name', `%${escapeLike(term)}%`);
  if (categoryId) query = query.eq('category_id', categoryId);

  if (sort === 'price_asc') query = query.order('price', { ascending: true });
  else if (sort === 'price_desc') query = query.order('price', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  query = query.order('id', { ascending: true }).range(from, to);
  if (signal) query = query.abortSignal(signal);

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);

  const total = count ?? 0;
  return { 
    items: data,
    count: total,
    nextPage: to + 1 < total ? page + 1 : undefined,
  };
}

export async function getProductSuggestions(search, { signal } = {}) {
  const term = search.trim();
  if (term.length < 2) return [];

  let query = supabase
    .from('products')
    .select('id, name')
    .ilike('name', `%${escapeLike(term)}%`)
    .order('name')
    .limit(4);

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


export async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .order('created_at', { ascending: false });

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