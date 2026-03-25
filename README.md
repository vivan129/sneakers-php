# NO LOGO JUST VIBE — Sneakers Store

A full-stack sneaker e-commerce platform built for cPanel shared hosting. React frontend, PHP 8 backend, MySQL database, Razorpay payments.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | PHP 8.1+, custom MVC (no framework) |
| Database | MySQL 8 |
| Payments | Razorpay |
| Hosting | cPanel shared hosting |

---

## Features

- Product catalog with filtering, search, and size selection
- Cart drawer, checkout with Razorpay (UPI / Cards / Net Banking / Wallets)
- User auth — signup, login, email OTP verification
- Order history in user profile
- Admin dashboard — products, orders, users, page CMS
- Order status management with bulk update and date filters (Today / Week / Month)
- CMS for About, Contact, FAQ page content
- 3D spinning coin hero animation

---

## Project Structure

```
├── app/
│   ├── Config/         env.php, db.php
│   ├── Controllers/    ApiController.php
│   └── Core/           Router.php, Http.php
├── database/
│   └── migrations/
│       ├── 001_create_tables.sql
│       ├── 002_seed_data.sql
│       ├── 003_page_content.sql
│       └── 004_email_verification.sql
├── frontend/           React + Vite app
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── context/
│       └── layouts/
├── public_html/        Web root (upload to cPanel)
│   ├── dist/           React build output
│   ├── api/index.php   API entry point
│   ├── .htaccess       SPA routing + API rewrite
│   └── private/        PHP backend (Deny from all)
│       ├── .env
│       ├── bootstrap.php
│       ├── app/        → copy of /app
│       └── routes/web.php
└── scripts/
    └── create_admins.php
```

---

## Local Development

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

---

## cPanel Deployment

### 1. Database

Run migrations in order in phpMyAdmin:

```
001_create_tables.sql
002_seed_data.sql
003_page_content.sql
004_email_verification.sql
```

### 2. Upload files

Upload `public_html/` to your domain's web root:

```
/home/username/yourdomain.com/
├── dist/
├── api/
├── .htaccess
└── private/
    ├── .env          ← create manually
    ├── bootstrap.php
    ├── app/
    └── routes/
```

### 3. Create `private/.env`

```env
APP_NAME=NO LOGO JUST VIBE
APP_URL=https://yourdomain.com

DB_HOST=localhost
DB_DATABASE=your_db
DB_USERNAME=your_user
DB_PASSWORD=your_pass

SESSION_NAME=nljv_session

RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx

MAIL_FROM=noreply@yourdomain.com
```

### 4. Build frontend

```bash
cd frontend && npm run build
# upload frontend/dist/ → public_html/dist/
```

### 5. Create admin users

Upload `scripts/create_admins.php` to `public_html/create_admins.php`, open it in a browser, then **delete it immediately**.

---

## API Reference

### Auth
| Method | Path | |
|---|---|---|
| POST | `/api/auth/signup` | Register (sets email_verified=0, triggers OTP) |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/send-otp` | Send 6-digit OTP to email |
| POST | `/api/auth/verify-otp` | Verify OTP |

### Products
| Method | Path | |
|---|---|---|
| GET | `/api/products` | List active products |
| GET | `/api/products/{id}` | Product detail with variants |
| POST | `/api/products` | Create (admin) |
| PUT | `/api/products/{id}` | Update (admin) |
| DELETE | `/api/products/{id}` | Delete (admin) |
| POST | `/api/upload` | Upload product image (admin) |

### Orders
| Method | Path | |
|---|---|---|
| GET | `/api/orders` | List orders |
| POST | `/api/orders` | Place order + verify Razorpay signature |
| PUT | `/api/orders/{id}/status` | Update single order status (admin) |
| POST | `/api/orders/bulk-status` | Bulk status update (admin) |

### Pages CMS
| Method | Path | |
|---|---|---|
| GET | `/api/pages/{slug}` | Get page content (about/contact/faq) |
| PUT | `/api/pages/{slug}` | Update page content (admin) |

### Other
| Method | Path | |
|---|---|---|
| POST | `/api/razorpay/create-order` | Create Razorpay order (returns order_id + key) |
| GET | `/api/stats` | Dashboard summary stats |
| GET | `/api/stats/bestsellers` | Top selling products |

---

## Admin

Go to `/admin` — redirects to login if not admin. Only `role = admin` users have access.

Use `scripts/create_admins.php` to create admin accounts safely (passwords hashed by PHP).

---

## Email Verification

New signups receive a 6-digit OTP via `mail()`. Works on cPanel out of the box. Set `MAIL_FROM` in `.env` to a domain email address for better deliverability.

---

## License

Private.
