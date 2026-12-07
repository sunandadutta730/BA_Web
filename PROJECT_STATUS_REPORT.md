# Fieldstore E-commerce Project Status

**Updated:** 7 December 2026

## Executive summary

The customer and Admin React apps now have Supabase Auth and database access wired in source. A first schema migration with row-level security is prepared, and the nursery catalog is the shared product source in both apps.

**The project endpoint is now reachable, but database access is not ready yet.** The URL in the User and Admin env files had an extra `/rest/v1/` path; it has been corrected to the project base URL. Read-only REST checks find `products` and `profiles`, but the publishable-key role has no SQL permission on those tables. The expected `addresses`, `cart_items`, `orders`, and `order_items` routes are not present. The prepared migration has not been applied remotely.

## Status by area

| Area | Current status | Output |
| --- | --- | --- |
| Customer storefront | Supabase-wired UI | Nursery product catalog, database-driven categories and stock, search, product details, and themed footer. Local plant records are fallback data. |
| Customer cart | Supabase-wired UI | Guest cart uses local storage. Signed-in cart reads/writes cart_items. Quantity, removal, and price summary work in the UI. |
| Customer profile | Supabase-wired UI | Reads customer profile, address, and order history; name and default shipping address can be saved. |
| Customer login | Supabase Auth wired | Email/password login, registration, persistent sessions, password visibility, and Google OAuth call. Google requires provider setup in Supabase. |
| Checkout | Order creation wired | Address is saved and place_order creates an unpaid order, writes line items, decrements stock, and clears the database cart. No payment provider is connected. |
| Admin login | Supabase Auth wired | Email/password login checks that the profile role is admin. Admin data access is also protected by database RLS. |
| Admin products | Supabase-wired UI | Lists products, searches, shows product/out-of-stock counts, and supports add/edit/delete. |
| Admin customers | Supabase-wired UI | Reads customer profiles from the database. |
| Admin orders | Supabase-wired UI | Reads orders and items and lets an admin update fulfillment status. |
| Database schema | Migration prepared, not applied | Defines profiles, products, addresses, cart_items, orders, order_items, row-level policies, signup profile trigger, checkout function, and eight nursery seed products. |
| Custom backend | Not implemented | The project uses Supabase Auth and Postgres directly through RLS-protected browser clients. The Backend folder has no API server. |
| Payments | Not implemented | Orders are recorded as unpaid; there is no payment gateway integration. |

## Files and outputs

### User app

- Catalog and product details load through the Supabase client.
- Login/register use Supabase Auth.
- Customer profile and addresses use profiles and addresses.
- Signed-in carts use cart_items; checkout calls the database place_order function.
- Order history reads orders and order_items.

### Admin app

- Admin login checks profiles.role before showing protected sections.
- Product management uses products.
- Customers view uses profiles.
- Orders view uses orders and order_items.

### Database setup

- Migration: supabase/migrations/202612070001_initial_store_schema.sql
- Setup guide: supabase/SETUP.md
- Browser clients use only the publishable key.
- Secret key is stored only in ignored Backend/.env.local; it is not imported into either browser app.
- Root .gitignore now excludes local environment files, dependencies, and generated build output.

## Work still required

1. Inspect the existing `products` and `profiles` columns, then apply or adapt the migration in the Supabase SQL Editor. The current role lacks table grants, and four required tables are missing.
2. Confirm the database migration succeeds and the app can read the public product catalog.
3. Create a customer account, then promote the first Admin through a trusted SQL update described in supabase/SETUP.md.
4. Configure Google OAuth if it is needed.
5. Select and integrate a payment provider.
6. Run build checks and exercise the full customer/Admin flows once the database is available.

## Completion assessment

The frontend screens and local interactions are largely laid out, and the code paths to Supabase are prepared. End-to-end completion is still blocked on verifying the publishable key and applying the remote schema. A single completion percentage would be misleading without an agreed requirements list and acceptance criteria.

## Verification note

No build, browser review, or test suite has been run for this update. Supabase checks were read-only: they confirmed the project endpoint and identified the table permission/missing-route errors. The database migration has not been executed.
