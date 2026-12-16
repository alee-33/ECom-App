E-COMMERCE STORE

OVERVIEW
React and Vite frontend backed by Supabase Auth, Database, and Storage. Redux holds authentication and filter state. TanStack Query fetches and caches server data.

SETUP
1. Install dependencies with npm install.
2. Create a .env file beside package.json:
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
3. In Supabase, enable anonymous sign-ins for guest carts.
4. Run supabase/setup.sql in the Supabase SQL Editor. It creates the tables, buckets, RLS policies, and functions. Use this consolidated file rather than the older separate SQL files.
5. Add the local and deployed app URLs plus /auth/callback in Supabase Auth URL Configuration.
6. Create and confirm an admin in Authentication > Users. Promote the account after creation:
   insert into public.profiles (id, email, full_name, role)
   select id, email, 'Admin', 'admin'
   from auth.users
   where email = 'admin@example.com'
   on conflict (id) do update set role = 'admin';
7. Start the app with npm run dev.

FEATURES

Storefront
- Browse featured and all products, with category, search, and price sorting filters.
- Browse products in numbered pages of 12. Search, category, sort, and page are reflected in the URL; changing pages replaces the current history entry.
- Search suggestions appear while the search field is focused and contains at least two characters. Selecting a suggestion opens that product's detail page.
- Open product details, view product images, see related products, add to cart, and save to a wishlist.
- Category selection uses category IDs; an empty ID means all categories.

Accounts and cart
- Guests can browse and shop with an anonymous Supabase session. Their cart is stored in the database and merged into their customer cart after sign-in or registration.
- Customers can register, sign in, verify email, update their name and avatar, view orders, and manage a wishlist.
- Cart quantity changes are optimistic: the UI updates immediately and rolls back if the database request fails.
- Customer account routes require a customer session. Admins are sent directly to the admin area instead of seeing the storefront.
- The app checks blocked customer accounts after authentication, when the tab regains focus, and periodically while open.

Checkout and orders
- Checkout collects shipping details and uses a simulated card form. Card data is not processed or stored; only the last four digits are saved. Do not enter real card details.
- Card numbers are grouped with spaces and the expiry field formats as MM/YY. After checkout, the return URL indicates success without including the order UUID.
- The checkout function validates the customer and available stock, creates the order and item snapshots, decrements inventory, and clears the cart atomically.
- Customers can view their order history. Admins can view all orders and update their status.

Reviews
- Reviews are public to read. A customer can write reviews for products in non-cancelled orders.
- Customers can post multiple reviews for the same product and edit their own reviews.

Admin
- Admin registration is not available in the app. An account must be created in Supabase Auth and assigned role = admin in profiles.
- Admins are redirected to the admin panel on app start and cannot browse the storefront while signed in as admin.
- The dashboard shows order, revenue, and top-product summaries.
- Admins can add categories, edit category names and images, manage product details and images, feature or unfeature products, and delete products individually or in bulk.
- Admin product listings use numbered pages of 12 and URL-backed search, category, sort, stock, featured, and product filters. Bulk feature, unfeature, and delete actions apply only to products on the current page.
- If image cleanup fails after a product update or deletion succeeds, the catalog operation remains successful and the cleanup failure is logged.
- Admins can review customer information, block or unblock customer accounts, and update order statuses. Cancelling an order restores its remaining product stock; cancelled orders cannot be reopened.

DATA AND ACCESS
- Authentication is not optimistic: the app waits for Supabase to confirm the session and load the profile before deciding whether the user is a customer, admin, or blocked.
- Product and order data use TanStack Query caching. Data is fresh for three minutes and kept in cache for up to ten minutes after it is unused.
- Product deletion and cart changes update the UI optimistically; failed requests restore the previous data.
- Supabase RLS policies are the security boundary. Public users can read products, categories, and images; admin-only rules protect catalog changes; customers can access only their own account data.

PERFORMANCE
- Route pages are code-split and downloaded when visited. The router, route guards, MainLayout, HomePage, auth listener, spinner, and error page load with the app.
- Account and admin layouts and their pages load on demand. Route guards stay above protected pages, so denied users do not download those page chunks.
- Page content shows a spinner while a lazy chunk loads. Route load failures show the error page with a Try again button.
- Product cards, category images, cart and order thumbnails, and gallery thumbnails use lazy image loading with reserved dimensions. The main product-detail image stays eager and high-priority.
- Customer data hooks are in useStoreData.js; admin order, customer, blocking, and dashboard hooks are in useAdminStoreData.js.
- An open product-detail page refreshes stock every 15 seconds and when its tab regains focus. A failed add-to-cart attempt also refreshes that product's stock.

COMMANDS
- npm run dev: start the local development server
- npm run build: create a production build
