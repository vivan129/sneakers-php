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
