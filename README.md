# Sheila May's Digital Bouquet Catalog

A React + TypeScript front end (Vite, Tailwind) with a Node + Express API and a PostgreSQL database.

## What you need

- Node.js 22.9 or newer
- PostgreSQL 12 or newer

## First-time setup

1. Create an empty database, for example `createdb bouquet`.
2. Copy `.env.example` to `.env` and fill it in (`DATABASE_URL` and `JWT_SECRET`).
3. Install, then create the tables and starting filter options:

   ```sh
   npm install
   npm run db:init
   ```

4. Create the first staff account (the password must be at least 10 characters):

   ```sh
   npm run user:create -- admin@example.com "a long password" admin
   ```

   Run the same command again to reset a password. Roles are `admin` or `staff`.

## Running it while developing

Use two terminals:

```sh
npm run server:dev   # the API on http://localhost:3001
npm run dev          # the site on http://localhost:5173 (talks to the API through a proxy)
```

Log in at `/admin/login` with the email and password from step 4, then add the real arrangements and photos under **Products**.

## Running it for real

```sh
npm start            # builds the site, then serves it and the API from one port
```

Set `NODE_ENV=production` when the site is served over HTTPS (it makes the login cookie HTTPS-only). Set `TRUST_PROXY=true` if it sits behind a proxy such as nginx.

## Notes

- **Database:** `db/schema.sql` (tables) and `db/seed.sql` (filter options and shop details). Both are safe to run again. No arrangements are seeded; add yours in the staff area.
- **Forgot password** emails a one-time link to a staff account. Set `SMTP_USER` and `SMTP_PASS` (on the host too), and `APP_URL` if the site is not on Vercel or your local Vite server.
- **Photos** are saved in `uploads/` (change with `UPLOAD_DIR`). Back this folder up with the database.
- **Price** is stored as text so it can hold a number like `1450` or the word `Sold`. `Price_Num` is a numeric copy used by the price filter, and it is empty for sold items.
- **Analytics** records page views, card clicks and "How to order" clicks. Views and clicks by logged-in staff are not counted, so test in a private window or set `ANALYTICS_COUNT_STAFF=true` in `.env`. The Analytics page in the staff area shows views, card clicks and "How to order" clicks per arrangement.
