begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) > 0),
  slug text not null unique,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  description text,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.wishlist_items (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  total numeric(10,2) not null check (total >= 0),
  shipping_name text not null,
  shipping_phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  shipping_postal_code text not null,
  shipping_country text not null,
  payment_status text not null default 'paid' check (payment_status in ('paid', 'refunded')),
  payment_last4 char(4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null default 'Customer',
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 2000),
  created_at timestamptz not null default now()
);

alter table public.reviews
  drop constraint if exists reviews_product_id_user_id_key;

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.categories to anon, authenticated;
grant select, insert, update, delete on public.products to anon, authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.wishlist_items to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;
grant select, insert, update, delete on public.reviews to authenticated;
grant select on public.reviews to anon;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

insert into storage.buckets (id, name, public) values
  ('product-images', 'product-images', true),
  ('category-images', 'category-images', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url, is_blocked) on public.profiles to authenticated;

drop policy if exists "profiles: select own" on public.profiles;
drop policy if exists "profiles: admin select all" on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
drop policy if exists "profiles: admin block customers" on public.profiles;

create policy "profiles: select own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: admin select all" on public.profiles
  for select to authenticated
  using (public.is_admin());

create policy "profiles: insert own" on public.profiles
  for insert to authenticated
  with check (
    id = (select auth.uid())
    and role = 'customer'
    and is_blocked = false
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and not is_blocked)
  with check (id = (select auth.uid()) and not is_blocked);

create policy "profiles: admin block customers" on public.profiles
  for update to authenticated
  using (public.is_admin() and role = 'customer')
  with check (public.is_admin() and role = 'customer');

revoke insert, update, delete on public.categories from anon;
revoke insert, update, delete on public.products from anon;

drop policy if exists "dev categories: all" on public.categories;
drop policy if exists "categories: public read" on public.categories;
drop policy if exists "categories: admin write" on public.categories;

create policy "categories: public read" on public.categories
  for select to anon, authenticated
  using (true);

create policy "categories: admin write" on public.categories
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "dev products: all" on public.products;
drop policy if exists "products: public read" on public.products;
drop policy if exists "products: admin write" on public.products;

create policy "products: public read" on public.products
  for select to anon, authenticated
  using (true);

create policy "products: admin write" on public.products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "cart: own rows" on public.cart_items;
create policy "cart: own rows" on public.cart_items
  for all to authenticated
  using (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  )
  with check (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  );

drop policy if exists "dev product-images select" on storage.objects;
drop policy if exists "dev product-images insert" on storage.objects;
drop policy if exists "dev product-images update" on storage.objects;
drop policy if exists "dev product-images delete" on storage.objects;
drop policy if exists "product-images: public read" on storage.objects;
drop policy if exists "product-images: admin insert" on storage.objects;
drop policy if exists "product-images: admin update" on storage.objects;
drop policy if exists "product-images: admin delete" on storage.objects;

create policy "product-images: public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

create policy "product-images: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "product-images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

create policy "product-images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "dev category-images select" on storage.objects;
drop policy if exists "dev category-images insert" on storage.objects;
drop policy if exists "dev category-images update" on storage.objects;
drop policy if exists "dev category-images delete" on storage.objects;
drop policy if exists "category-images: public read" on storage.objects;
drop policy if exists "category-images: admin insert" on storage.objects;
drop policy if exists "category-images: admin update" on storage.objects;
drop policy if exists "category-images: admin delete" on storage.objects;

create policy "category-images: public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'category-images');

create policy "category-images: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'category-images' and public.is_admin());

create policy "category-images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'category-images' and public.is_admin());

create policy "category-images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'category-images' and public.is_admin());

drop policy if exists "avatars: public read" on storage.objects;
drop policy if exists "avatars: insert own folder" on storage.objects;
drop policy if exists "avatars: update own folder" on storage.objects;
drop policy if exists "avatars: delete own folder" on storage.objects;

create policy "avatars: public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');

create policy "avatars: insert own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars: update own folder" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars: delete own folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "wishlist: own rows" on public.wishlist_items;
create policy "wishlist: own rows" on public.wishlist_items
  for all to authenticated
  using (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  )
  with check (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  );

revoke update on public.orders from authenticated;
revoke update (status, payment_status, updated_at) on public.orders from authenticated;

drop policy if exists "orders: select own" on public.orders;
drop policy if exists "orders: admin select all" on public.orders;
drop policy if exists "orders: admin update status" on public.orders;

create policy "orders: select own" on public.orders
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  );

create policy "orders: admin select all" on public.orders
  for select to authenticated
  using (public.is_admin());

drop policy if exists "order_items: select own" on public.order_items;
drop policy if exists "order_items: admin select all" on public.order_items;

create policy "order_items: select own" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = (select auth.uid())
    )
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  );

create policy "order_items: admin select all" on public.order_items
  for select to authenticated
  using (public.is_admin());

drop policy if exists "reviews: public read" on public.reviews;
drop policy if exists "reviews: insert own if purchased" on public.reviews;
drop policy if exists "reviews: update own" on public.reviews;
drop policy if exists "reviews: delete own or admin" on public.reviews;

create policy "reviews: public read" on public.reviews
  for select to anon, authenticated
  using (true);

create policy "reviews: insert own if purchased" on public.reviews
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
    and exists (
      select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.user_id = (select auth.uid())
        and oi.product_id = reviews.product_id
        and o.status <> 'cancelled'
    )
  );

create policy "reviews: update own" on public.reviews
  for update to authenticated
  using (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.is_blocked
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.user_id = (select auth.uid())
        and oi.product_id = reviews.product_id
        and o.status <> 'cancelled'
    )
  );

revoke truncate, trigger, references on all tables in schema public from anon, authenticated;


create or replace function public.checkout_order(
  p_shipping_name text,
  p_shipping_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_shipping_postal_code text,
  p_shipping_country text,
  p_payment_last4 text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_total numeric(10, 2) := 0;
  v_item record;
begin
  if v_user_id is null then
    raise exception 'Sign in before placing an order.';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = v_user_id and role = 'customer' and not is_blocked
  ) then
    raise exception 'This account cannot place an order.';
  end if;

  if coalesce(trim(p_shipping_name), '') = ''
     or coalesce(trim(p_shipping_phone), '') = ''
     or coalesce(trim(p_shipping_address), '') = ''
     or coalesce(trim(p_shipping_city), '') = ''
     or coalesce(trim(p_shipping_postal_code), '') = ''
     or coalesce(trim(p_shipping_country), '') = '' then
    raise exception 'Complete all shipping fields before placing your order.';
  end if;

  if p_payment_last4 is null or p_payment_last4 !~ '^[0-9]{4}$' then
    raise exception 'Enter valid simulated card details.';
  end if;

  perform 1
  from public.cart_items ci
  where ci.user_id = v_user_id
  order by ci.product_id
  for update;

  if not exists (select 1 from public.cart_items where user_id = v_user_id) then
    raise exception 'Your cart is empty.';
  end if;

  insert into public.orders (
    user_id, total, shipping_name, shipping_phone, shipping_address,
    shipping_city, shipping_postal_code, shipping_country, payment_last4
  ) values (
    v_user_id, 0, trim(p_shipping_name), trim(p_shipping_phone),
    trim(p_shipping_address), trim(p_shipping_city), trim(p_shipping_postal_code),
    trim(p_shipping_country), p_payment_last4
  )
  returning id into v_order_id;

  for v_item in
    select ci.product_id, ci.quantity, p.name, p.price, p.images
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.user_id = v_user_id
    order by p.id
    for update of ci, p
  loop
    update public.products
    set stock = stock - v_item.quantity,
        updated_at = now()
    where id = v_item.product_id and stock >= v_item.quantity;

    if not found then
      raise exception 'Not enough stock remains for "%". Refresh your cart and try again.', v_item.name;
    end if;

    v_total := v_total + (v_item.price * v_item.quantity);

    insert into public.order_items (
      order_id, product_id, product_name, product_image, unit_price, quantity
    ) values (
      v_order_id, v_item.product_id, v_item.name, v_item.images[1],
      v_item.price, v_item.quantity
    );
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  delete from public.cart_items where user_id = v_user_id;

  return v_order_id;
end;
$$;

revoke all on function public.checkout_order(text, text, text, text, text, text, text)
  from public, anon;
grant execute on function public.checkout_order(text, text, text, text, text, text, text)
  to authenticated;

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_current_status text;
  v_item record;
begin
  if not public.is_admin() then
    raise exception 'Only admins can update order status.';
  end if;

  if p_status is null or p_status not in (
    'pending', 'processing', 'shipped', 'delivered', 'cancelled'
  ) then
    raise exception 'Invalid order status.';
  end if;

  select status
  into v_current_status
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if v_current_status = 'cancelled' and p_status <> 'cancelled' then
    raise exception 'Cancelled orders cannot be reopened.';
  end if;

  if v_current_status <> 'cancelled' and p_status = 'cancelled' then
    for v_item in
      select oi.product_id, sum(oi.quantity)::integer as quantity
      from public.order_items oi
      where oi.order_id = p_order_id
        and oi.product_id is not null
      group by oi.product_id
      order by oi.product_id
    loop
      update public.products
      set stock = stock + v_item.quantity,
          updated_at = now()
      where id = v_item.product_id;
    end loop;
  end if;

  update public.orders
  set status = p_status,
      updated_at = now()
  where id = p_order_id;
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text)
  from public, anon;
grant execute on function public.admin_update_order_status(uuid, text)
  to authenticated;

commit;

-- Create and confirm an Auth user first, then promote that profile manually:
-- update public.profiles set role = 'admin' where email = 'admin@example.com';
