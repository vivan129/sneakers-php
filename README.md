# NO LOGO JUST VIBE - PHP Starter (Shared Hosting Ready)

This is a fresh PHP + MySQL backend starter to replace the Node.js stack for shared hosting.

## What's included

- Pure PHP backend (`public/index.php` entrypoint)
- `.env`-based configuration for secrets
- Razorpay integration endpoints
- Product system with:
  - product types (`shoe`, `apparel`, `accessory`)
  - description support
  - size variants (`S`, `M`, `L`, etc.)
  - image uploads (file uploads, not links)
- Auth endpoints (`signup`, `login`, `logout`)
- Admin/user dashboard API endpoints
- SQL migration scripts + CLI migration runner

## Folder structure

- `public/` web root for shared hosting
- `app/` controllers/config/router
- `database/migrations/` SQL files
- `scripts/migrate.php` migration runner

## 1) Setup

1. Copy `.env.example` to `.env`
2. Fill DB and Razorpay secrets in `.env`
3. Create MySQL database in your hosting panel

## 2) Run migrations

From project root:

```bash
php scripts/migrate.php
```

This will create all tables and seed basic data.

## 3) Shared hosting deployment

1. Upload project files.
2. Set document root to the `public` folder.
3. Ensure Apache rewrite is enabled (`public/.htaccess` already included).
4. Ensure PHP extensions enabled: `pdo`, `pdo_mysql`, `curl`, `json`.

## 4) Key API routes

- `GET /` health route
- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /products`
- `POST /products` (admin session required)
- `POST /payments/create-order`
- `POST /payments/verify-signature`
- `GET /dashboard/admin`
- `GET /dashboard/user`

## Razorpay notes

Keep these values only in `.env`:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

Never commit `.env`.
