# Fieldstore E-commerce

Fieldstore has two separate React + Vite frontends: the customer storefront and the Admin dashboard. Both use Supabase for authentication and database access. There is currently no custom server to run from the `Backend` folder.

## Requirements

- Node.js and npm installed
- A Supabase project for authentication and database features

Check the installed versions with:

```powershell
node --version
npm --version
```

## Configure Supabase

Each frontend needs its own local environment file. Copy `.env.example` to `.env.local` in both `Frontend/User` and `Frontend/Admin`, then set the project URL and publishable key:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
```

Use the project base URL only; do not append `/rest/v1/`. Keep secret/service-role keys out of both frontend environment files. `.env.local` is ignored by Git.

The database setup guide is [supabase/SETUP.md](supabase/SETUP.md). It covers the schema migration, initial Admin account, and optional Google sign-in. The current Supabase project has only some of the required tables and still needs its schema and permissions aligned before all data features will work.

## Install dependencies

Open a terminal in each frontend folder and install its dependencies:

```powershell
cd C:\Users\User\Documents\BA_Web\Frontend\User
npm install
```

In a second terminal:

```powershell
cd C:\Users\User\Documents\BA_Web\Frontend\Admin
npm install
```

## Run the apps

Start the customer storefront in the User terminal:

```powershell
npm run dev
```

Start the Admin dashboard in the Admin terminal:

```powershell
npm run dev
```

Vite prints the local URL for each app in its terminal. Open those URLs in your browser. If both apps start together, Vite may choose a different port for the second app; use the URL it prints.

To stop an app, focus its terminal and press `Ctrl+C`.

## Production build

Build either frontend from its own folder:

```powershell
npm run build
```

The output is written to that frontend's `dist` folder. To preview a build locally, run:

```powershell
npm run preview
```

## Backend status

`Backend` currently contains environment examples only; there is no custom API server or backend run command. The frontend connects directly to Supabase using the publishable key and relies on database grants and row-level security policies.
