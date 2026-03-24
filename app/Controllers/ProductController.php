<?php

namespace App\Controllers;

declare(strict_types=1);

class ProductController
{
    public function list(): void
    {
        $stmt = db()->query('SELECT p.id, p.name, p.slug, p.product_type, p.description, p.base_price, p.status, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            ORDER BY p.created_at DESC');

        $products = $stmt->fetchAll();
        foreach ($products as &$product) {
            $variantsStmt = db()->prepare('SELECT id, size_label, sku, price, stock_quantity FROM product_variants WHERE product_id = :product_id');
            $variantsStmt->execute(['product_id' => (int) $product['id']]);
            $product['variants'] = $variantsStmt->fetchAll();
        }

        header('Content-Type: application/json');
        echo json_encode(['products' => $products]);
    }

    public function create(): void
    {
        $this->requireAdmin();

        $name = trim((string) ($_POST['name'] ?? ''));
        $slug = trim((string) ($_POST['slug'] ?? ''));
        $description = trim((string) ($_POST['description'] ?? ''));
        $productType = trim((string) ($_POST['product_type'] ?? 'shoe'));
        $categoryId = (int) ($_POST['category_id'] ?? 0);
        $basePrice = (float) ($_POST['base_price'] ?? 0);

        if ($name === '' || $slug === '' || $description === '' || $categoryId < 1 || $basePrice <= 0) {
            $this->json(['error' => 'name, slug, description, category_id and base_price are required'], 422);
            return;
        }

        $pdo = db();
        $pdo->beginTransaction();

        try {
            $stmt = $pdo->prepare('INSERT INTO products (name, slug, description, product_type, category_id, base_price, status)
                VALUES (:name, :slug, :description, :product_type, :category_id, :base_price, :status)');
            $stmt->execute([
                'name' => $name,
                'slug' => $slug,
                'description' => $description,
                'product_type' => $productType,
                'category_id' => $categoryId,
                'base_price' => $basePrice,
                'status' => 'active',
            ]);

            $productId = (int) $pdo->lastInsertId();

            $sizes = $_POST['sizes'] ?? ['S', 'M', 'L'];
            $stocks = $_POST['stocks'] ?? [10, 10, 10];
            $prices = $_POST['prices'] ?? [$basePrice, $basePrice, $basePrice];

            foreach ($sizes as $index => $size) {
                $sizeLabel = trim((string) $size);
                if ($sizeLabel === '') {
                    continue;
                }
                $sku = strtoupper(substr($slug, 0, 8)) . '-' . strtoupper($sizeLabel);
                $variantStmt = $pdo->prepare('INSERT INTO product_variants (product_id, size_label, sku, price, stock_quantity)
                    VALUES (:product_id, :size_label, :sku, :price, :stock_quantity)');
                $variantStmt->execute([
                    'product_id' => $productId,
                    'size_label' => $sizeLabel,
                    'sku' => $sku,
                    'price' => (float) ($prices[$index] ?? $basePrice),
                    'stock_quantity' => (int) ($stocks[$index] ?? 0),
                ]);
            }

            if (!empty($_FILES['image']['tmp_name'])) {
                $upload = $this->saveUpload($_FILES['image']);
                $imgStmt = $pdo->prepare('INSERT INTO product_images (product_id, image_path, alt_text, is_primary)
                    VALUES (:product_id, :image_path, :alt_text, :is_primary)');
                $imgStmt->execute([
                    'product_id' => $productId,
                    'image_path' => $upload,
                    'alt_text' => $name,
                    'is_primary' => 1,
                ]);
            }

            $pdo->commit();
            $this->json(['message' => 'product created', 'product_id' => $productId], 201);
        } catch (\Throwable $e) {
            $pdo->rollBack();
            $this->json(['error' => 'failed to create product', 'details' => $e->getMessage()], 500);
        }
    }

    private function saveUpload(array $file): string
    {
        $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp'];
        if (!in_array($ext, $allowed, true)) {
            throw new \RuntimeException('Invalid image type. Use jpg, jpeg, png, webp');
        }

        $name = bin2hex(random_bytes(12)) . '.' . $ext;
        $targetDir = dirname(__DIR__, 2) . '/public/uploads/products';
        if (!is_dir($targetDir) && !mkdir($targetDir, 0775, true) && !is_dir($targetDir)) {
            throw new \RuntimeException('Unable to create upload directory');
        }

        $targetPath = $targetDir . '/' . $name;
        if (!move_uploaded_file((string) $file['tmp_name'], $targetPath)) {
            throw new \RuntimeException('File upload failed');
        }

        return '/uploads/products/' . $name;
    }

    private function requireAdmin(): void
    {
        if (($_SESSION['role'] ?? '') !== 'admin') {
            $this->json(['error' => 'admin access required'], 403);
            exit;
        }
    }

    private function json(array $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
