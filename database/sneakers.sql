-- Sneakers PHP – full schema + seed data
-- Import this file via phpMyAdmin or: mysql -u user -p dbname < sneakers.sql

SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------
-- Tables
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin','user') NOT NULL DEFAULT 'user',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(191) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2) NULL,
    image VARCHAR(255) NOT NULL,
    category VARCHAR(120) NOT NULL,
    badge VARCHAR(30) NULL,
    in_stock TINYINT(1) NOT NULL DEFAULT 1,
    description TEXT NOT NULL,
    product_type ENUM('shoes','apparel','accessory') NOT NULL DEFAULT 'shoes',
    featured TINYINT(1) NOT NULL DEFAULT 0,
    status ENUM('active','draft','archived') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_products_brand (brand),
    INDEX idx_products_category (category),
    INDEX idx_products_product_type (product_type),
    INDEX idx_products_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    size_label VARCHAR(20) NOT NULL,
    sku VARCHAR(120) NOT NULL UNIQUE,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_variants_product FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_variants_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(40) PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    customer VARCHAR(140) NOT NULL,
    amount_num DECIMAL(10,2) NOT NULL,
    status ENUM('Processing','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Processing',
    shipping_name VARCHAR(140) NULL,
    shipping_address VARCHAR(255) NULL,
    shipping_city VARCHAR(120) NULL,
    shipping_zip VARCHAR(20) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_orders_user_id (user_id),
    INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(40) NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(160) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    size_label VARCHAR(20) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_order_items_order_id (order_id),
    INDEX idx_order_items_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Seed data
-- --------------------------------------------------------

-- Default password for both accounts is: password
INSERT INTO users (name, email, password_hash, role, is_active)
VALUES
('Admin', 'admin@example.com', '$2y$10$Hf4HiV6zz9ME0P0F9jcu9eY5EcQ2f3jCk7w8R26D0ijhE2D9Ifo4W', 'admin', 1),
('Vivan', 'vivan@example.com', '$2y$10$Hf4HiV6zz9ME0P0F9jcu9eY5EcQ2f3jCk7w8R26D0ijhE2D9Ifo4W', 'user', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name), is_active = VALUES(is_active);

INSERT INTO products (slug, name, brand, price, original_price, image, category, badge, in_stock, description, product_type, featured, status)
VALUES
('phantom-runner', 'Phantom Runner', 'NO LOGO', 189, 249, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 'Running', 'Hot', 1, 'Responsive runner built for all-day comfort and clean street styling.', 'shoes', 1, 'active'),
('street-classic', 'Street Classic', 'Adidas', 149, NULL, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80', 'Lifestyle', 'Classic', 1, 'Daily rotation pair with premium upper and durable sole grip.', 'shoes', 1, 'active'),
('core-hoodie', 'Core Hoodie', 'NO LOGO', 89, 119, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', 'Hoodies', 'New', 1, 'Heavyweight hoodie cut for layered winter and evening wear.', 'apparel', 1, 'active'),
('city-tee', 'City Tee', 'NO LOGO', 49, NULL, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80', 'Tops', NULL, 1, 'Soft oversized street tee with minimal branding.', 'apparel', 0, 'active')
ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), status = VALUES(status);

INSERT INTO product_variants (product_id, size_label, sku, price, stock_quantity)
SELECT p.id, '8', CONCAT(UPPER(SUBSTRING(p.slug, 1, 10)), '-8'), p.price, 20 FROM products p WHERE p.slug = 'phantom-runner'
UNION ALL
SELECT p.id, '9', CONCAT(UPPER(SUBSTRING(p.slug, 1, 10)), '-9'), p.price, 18 FROM products p WHERE p.slug = 'phantom-runner'
UNION ALL
SELECT p.id, '10', CONCAT(UPPER(SUBSTRING(p.slug, 1, 10)), '-10'), p.price, 14 FROM products p WHERE p.slug = 'phantom-runner'
UNION ALL
SELECT p.id, 'M', CONCAT(UPPER(SUBSTRING(p.slug, 1, 10)), '-M'), p.price, 25 FROM products p WHERE p.slug = 'core-hoodie'
UNION ALL
SELECT p.id, 'L', CONCAT(UPPER(SUBSTRING(p.slug, 1, 10)), '-L'), p.price, 22 FROM products p WHERE p.slug = 'core-hoodie'
ON DUPLICATE KEY UPDATE stock_quantity = VALUES(stock_quantity);

SET FOREIGN_KEY_CHECKS = 1;

-- ── Page content (CMS) ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS page_content (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    page_slug VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL DEFAULT '',
    subtitle VARCHAR(500) NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    extra JSON NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO page_content (page_slug, title, subtitle, body, extra) VALUES
(
    'about',
    'Our Story',
    '',
    'We launched because we were tired of paying for hype. Every pair we carry is handpicked — not for clout, not for a logo, but for the craft behind it.\n\nAuthenticity isn''t a marketing word here. Every sneaker is verified before it ships.',
    JSON_OBJECT('hero_heading', 'Built for the Culture.', 'hero_sub', 'NO LOGO JUST VIBE started as a simple idea: great sneakers don''t need a billboard. They speak for themselves.')
),
(
    'contact',
    'Get In Touch',
    'We respond to every message within 24 hours.',
    '',
    JSON_OBJECT('email', 'support@nologojustvibe.in', 'hours', 'Mon – Sat, 10am – 6pm IST', 'note', 'For order issues, have your order number ready. For authenticity questions, include photos.')
),
(
    'faq',
    'Frequently Asked Questions',
    'Everything you need to know about ordering, shipping, and returns.',
    '',
    JSON_OBJECT('faqs', JSON_ARRAY(
        JSON_OBJECT('q', 'Are all your sneakers authentic?', 'a', 'Yes — every pair goes through a thorough authenticity check before it ships.'),
        JSON_OBJECT('q', 'How long does shipping take?', 'a', 'Standard shipping is 3–5 business days within India.'),
        JSON_OBJECT('q', 'What is your return policy?', 'a', 'We accept returns within 7 days of delivery for unworn items in original packaging.'),
        JSON_OBJECT('q', 'How do I find my size?', 'a', 'We use US sizing. Check the brand''s official size chart if you''re between sizes.'),
        JSON_OBJECT('q', 'What payment methods do you accept?', 'a', 'All major cards, UPI, net banking, and wallets via Razorpay.')
    ))
)
ON DUPLICATE KEY UPDATE id = id;
