# NO LOGO JUST VIBE - React Frontend + PHP Backend

This repository now includes:

- The same React frontend design you were using (`frontend/` source)
- A PHP + MySQL API backend (`/api/*`) for shared hosting
- SQL migrations + seed scripts

## Project layout

- `frontend/` React source (Vite + Tailwind)
- `public/` deployable web root (built frontend + uploads + API entry)
- `public/api/index.php` API entrypoint
- `app/` PHP core + API controller
- `database/migrations/` schema + seed SQL
- `scripts/migrate.php` migration runner

## Shared hosting deploy (Apache)

1. Upload the whole project.
2. Set your domain/document root to `public/`.
3. Copy `.env.example` to `.env` and fill DB + Razorpay keys.
4. Run migrations:
   ```bash
   php scripts/migrate.php
   ```

`public/.htaccess` already handles:
- SPA routes -> `index.html`
- API routes -> `public/api/index.php`

## React frontend notes

- Frontend source is in `frontend/`
- Current built frontend is already copied into `public/`.
- To rebuild frontend later:
  ```bash
  cd frontend
  npm install
  npm run build
  rsync -av --delete dist/ ../public/
  ```

## API routes used by frontend

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}`
- `POST /api/upload`
- `GET /api/users`
- `GET /api/users/{id}`
- `PUT /api/users/{id}`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/stats`
- `GET /api/stats/bestsellers`

## Sensitive values

Keep these only in `.env`:

- `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `APP_KEY`

Do not commit `.env`.
