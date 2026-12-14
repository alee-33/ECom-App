# E-commerce Store

A React storefront backed only by Supabase. It includes public product browsing, guest and customer carts, customer accounts, simulated checkout, reviews, and an admin area.

## Requirements

- Node.js 20.19+ or 22.12+
- A Supabase project
- A customer account and an admin account in Supabase Auth

## Run locally

1. Clone the repository and install dependencies:

   ```sh
   npm install
   ```

2. Create `.env` beside `package.json`:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

   Use the project URL and publishable/anon key from **Supabase → Project Settings → API**. Never put a `service_role` key in a browser app or commit real credentials.

3. Configure Supabase:

   - In **Authentication → Sign In / Providers**, enable anonymous sign-ins for guest carts.
   - Run [`supabase/schema.sql`](./supabase/schema.sql), then [`supabase/policies.sql`](./supabase/policies.sql), in the Supabase SQL Editor. The scripts create the required tables, buckets, grants, and row-level security policies. The schema script is safe to re-run and designed to preserve existing products/categories.
   - Create the admin user in **Authentication → Users** and mark it confirmed. Then set that user's `profiles.role` to `admin` in the SQL Editor. Admin registration is intentionally not exposed in the app.
   - Run [`supabase/checkout.sql`](./supabase/checkout.sql) in the SQL Editor. It installs the atomic `checkout_order` RPC required by the app. It checks the signed-in customer and stock, creates the order and item snapshots, decrements inventory, and clears that customer's cart in one transaction. Do not grant direct customer inserts on `orders` or `order_items`.
   - In **Authentication → URL Configuration**, add your local URL (for example `http://localhost:5173`) and the `/auth/callback` redirect URL.

   The database policies—not React route guards—are the security boundary. Do not restore the permissive development policies after applying `policies.sql`.

4. Start the development server:

   ```sh
   npm run dev
   ```

   Open the URL printed by Vite.

## Available scripts

- `npm run dev` — local development server
- `npm run lint` — ESLint
- `npm run build` — production build
- `npm run preview` — preview the production build

## Feature notes

- Guest carts are stored in `cart_items` under Supabase anonymous-auth user IDs and merge into a customer's cart when they sign in.
- Checkout is simulated. The card number, expiry, and security code are validated in the browser only; the app sends only the last four digits to the RPC. Do not enter real card details.
- Inventory is decremented within the checkout transaction. If stock changed since the cart was loaded, checkout fails and the cart remains available to retry.
- Reviews are unique per customer/product and the database policy enforces that the customer previously purchased the product.
- Admin functions require `profiles.role = 'admin'`. Customer blocking is enforced by policies and the checkout RPC in addition to the UI.

## Production setup

Configure Supabase Auth redirect URLs for the deployed domain, use HTTPS, keep the anon/publishable key restricted by RLS, and run both `npm run lint` and `npm run build` before deployment.
