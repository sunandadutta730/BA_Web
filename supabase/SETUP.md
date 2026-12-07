# Supabase setup

The User and Admin apps use @supabase/supabase-js with the publishable key. Database access is protected by the row-level security policies in migrations/202612070001_initial_store_schema.sql. The secret key is kept in Backend/.env.local and is never imported by either browser app.

## 1. Verify local configuration

The local configuration files are ignored by Git:

- Frontend/User/.env.local
- Frontend/Admin/.env.local
- Backend/.env.local

The two Vite apps need these values (use the project values, not the placeholders):

    VITE_SUPABASE_URL=https://your-project.supabase.co
    VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

The backend-only secret must never be given a VITE_ prefix or imported into browser code.

## 2. Apply the initial database migration

The project now has `products` and `profiles`, but read-only REST checks show the app role lacks SQL privileges on them. The required `addresses`, `cart_items`, `orders`, and `order_items` routes are also missing. Before applying the migration, compare the existing `products` and `profiles` columns with the migration because `create table if not exists` will not add missing columns to existing tables.

Run this read-only query in the Supabase SQL Editor to inspect existing public table columns:

    select table_name, column_name, data_type, is_nullable
    from information_schema.columns
    where table_schema = 'public'
    order by table_name, ordinal_position;

Once the existing `products` and `profiles` schemas are compatible, apply the migration:

1. Open the Supabase project SQL Editor.
2. Open migrations/202612070001_initial_store_schema.sql.
3. Review and run the SQL.

It creates profiles, products, addresses, cart_items, orders, and order_items; enables row-level security; adds customer/admin policies; creates the profile-on-signup trigger and checkout RPC; and seeds the eight nursery products.

## 3. Create and authorize the first admin

1. Start the User app and create an account through its registration form. Confirm the email if email confirmation is enabled.
2. In the SQL Editor, replace the email below with the new account email and run:

    update public.profiles
    set role = 'admin'
    where email = 'admin@example.com';

3. Sign in to the Admin app using that email and password.

The browser app cannot promote users to admin. The role update must be performed by a trusted project owner in Supabase.

## 4. Configure Google OAuth (optional)

Enable Google in Supabase Authentication providers and configure the provider client credentials and allowed redirect URLs for the local and deployed User app origins. The User login screen calls Supabase OAuth; it will return an error until that provider is configured.

## 5. Run the apps

In separate terminals:

    cd C:\Users\User\Documents\BA_Web\Frontend\User
    npm run dev

    cd C:\Users\User\Documents\BA_Web\Frontend\Admin
    npm run dev

## Current limits

- The API inspection request returned HTTP 401. Recheck the project URL and publishable key in the local environment files before expecting either app to connect.
- Product edits, profiles, carts, addresses, customers, and orders are wired to Supabase, but the remote migration has not been applied from this workspace.
- Checkout creates an order with payment status unpaid; no payment provider is configured.
- Product image upload/storage is not configured. Products currently use color placeholders or an optional image URL.
- This setup uses Supabase Auth and Postgres directly from the browser with RLS; there is no custom API server in Backend yet.
