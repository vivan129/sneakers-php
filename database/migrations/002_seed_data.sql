INSERT INTO users (name, email, password_hash, role)
VALUES
('Admin', 'admin@example.com', '$2y$10$Hf4HiV6zz9ME0P0F9jcu9eY5EcQ2f3jCk7w8R26D0ijhE2D9Ifo4W', 'admin')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO categories (name, slug, description)
VALUES
('Sneakers', 'sneakers', 'Street sneakers and limited editions'),
('Clothing', 'clothing', 'Oversized tees, hoodies, and streetwear apparel')
ON DUPLICATE KEY UPDATE name = VALUES(name);
