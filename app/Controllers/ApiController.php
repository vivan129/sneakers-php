<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Http;

class ApiController
{
    private const SHOE_SIZES = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13];
    private const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

    public function health(): void
    {
        Http::jsonResponse(['app' => env('APP_NAME', 'NO LOGO JUST VIBE'), 'status' => 'ok']);
    }

    public function signup(): void
    {
        $input = Http::input();
        $name = trim((string) ($input['name'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        if ($name === '' || $email === '' || $password === '') {
            Http::jsonResponse(['error' => 'name, email and password are required'], 422);
            return;
        }

        $stmt = db()->prepare('INSERT INTO users (name, email, password_hash, role, is_active, email_verified) VALUES (:name, :email, :password_hash, :role, :is_active, 0)');
        try {
            $stmt->execute([
                'name'          => $name,
                'email'         => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role'          => 'user',
                'is_active'     => 1,
            ]);
        } catch (\PDOException $e) {
            if ((int) $e->getCode() === 23000) {
                Http::jsonResponse(['error' => 'email already exists'], 409);
                return;
            }
            throw $e;
        }

        $id = (int) db()->lastInsertId();
        $user = $this->userPayload($id);
        $user['email_verified'] = 0;
        $_SESSION['user_id'] = $id;
        $_SESSION['role'] = 'user';
        Http::rawJsonResponse($user, 201);
    }

    public function login(): void
    {
        $input = Http::input();
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        $stmt = db()->prepare('SELECT id, name, email, role, is_active, email_verified, password_hash, created_at FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, (string) $user['password_hash'])) {
            Http::jsonResponse(['error' => 'invalid credentials'], 401);
            return;
        }

        if ((int) $user['is_active'] !== 1) {
            Http::jsonResponse(['error' => 'account is disabled'], 403);
            return;
        }

        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['role'] = (string) $user['role'];

        Http::rawJsonResponse([
            'id'             => (int) $user['id'],
            'name'           => (string) $user['name'],
            'email'          => (string) $user['email'],
            'role'           => (string) $user['role'],
            'email_verified' => (int) ($user['email_verified'] ?? 1),
            'joined'         => date('M Y', strtotime((string) $user['created_at'])),
        ]);
    }

    public function sendOtp(): void
    {
        $input = Http::input();
        $email = strtolower(trim((string) ($input['email'] ?? '')));

        $stmt = db()->prepare('SELECT id, name, email_verified FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user) {
            Http::jsonResponse(['error' => 'User not found'], 404);
            return;
        }

        if ((int) ($user['email_verified'] ?? 0) === 1) {
            Http::jsonResponse(['message' => 'already verified']);
            return;
        }

        $otp     = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expires = date('Y-m-d H:i:s', strtotime('+15 minutes'));

        db()->prepare('UPDATE users SET otp = :otp, otp_expires = :expires WHERE email = :email')
            ->execute(['otp' => $otp, 'expires' => $expires, 'email' => $email]);

        $appName = (string) env('APP_NAME', 'NO LOGO JUST VIBE');
        $fromEmail = (string) env('MAIL_FROM', 'noreply@nologojustvibe.in');
        $name = (string) $user['name'];

        $subject = "Your verification code — {$appName}";
        $html = "<!DOCTYPE html><html><body style='margin:0;padding:0;background:#0a0a0a;font-family:sans-serif'>
<table width='100%' cellpadding='0' cellspacing='0' style='background:#0a0a0a;padding:40px 20px'>
<tr><td align='center'>
<table width='480' cellpadding='0' cellspacing='0' style='background:#111111;border:1px solid rgba(255,255,255,0.08)'>
<tr><td style='padding:40px 40px 0'>
  <p style='color:#f5f5f5;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 24px'>NO LOGO JUST VIBE</p>
  <h1 style='color:#f5f5f5;font-size:28px;font-weight:900;margin:0 0 12px;line-height:1.2'>Verify your email</h1>
  <p style='color:rgba(245,245,245,0.5);font-size:15px;margin:0 0 32px'>Hi {$name}, enter this code to complete your registration. It expires in 15 minutes.</p>
</td></tr>
<tr><td style='padding:0 40px'>
  <div style='background:#1a1a1a;border:1px solid rgba(255,255,255,0.08);padding:28px;text-align:center'>
    <span style='color:#f5f5f5;font-size:42px;font-weight:900;letter-spacing:12px;font-family:monospace'>{$otp}</span>
  </div>
</td></tr>
<tr><td style='padding:24px 40px 40px'>
  <p style='color:rgba(245,245,245,0.3);font-size:12px;margin:0'>Didn't create an account? Ignore this email.</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>";

        $headers  = "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
        $headers .= "From: {$appName} <{$fromEmail}>\r\n";

        mail($email, $subject, $html, $headers);

        Http::jsonResponse(['message' => 'OTP sent']);
    }

    public function verifyOtp(): void
    {
        $input = Http::input();
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $otp   = trim((string) ($input['otp'] ?? ''));

        $stmt = db()->prepare('SELECT id, otp, otp_expires FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user) {
            Http::jsonResponse(['error' => 'User not found'], 404);
            return;
        }

        if ((string) $user['otp'] !== $otp) {
            Http::jsonResponse(['error' => 'Invalid code'], 400);
            return;
        }

        if (strtotime((string) $user['otp_expires']) < time()) {
            Http::jsonResponse(['error' => 'Code expired — request a new one'], 400);
            return;
        }

        db()->prepare('UPDATE users SET email_verified = 1, otp = NULL, otp_expires = NULL WHERE id = :id')
            ->execute(['id' => (int) $user['id']]);

        Http::jsonResponse(['message' => 'verified']);
    }

    public function logout(): void
    {
        $_SESSION = [];
        session_destroy();
        Http::jsonResponse(['message' => 'logout successful']);
    }

    public function listProducts(): void
    {
        $stmt = db()->query('SELECT id, name, brand, price, original_price, image, category, badge, in_stock, description, product_type, featured FROM products WHERE status = "active" ORDER BY created_at DESC');
        $rows = $stmt->fetchAll();

        $variantStmt = db()->prepare('SELECT size_label FROM product_variants WHERE product_id = :product_id ORDER BY id');

        $products = array_map(function (array $row) use ($variantStmt) {
            $variantStmt->execute(['product_id' => (int) $row['id']]);
            $sizes = array_map(static fn ($r) => is_numeric($r['size_label']) ? (float) $r['size_label'] : $r['size_label'], $variantStmt->fetchAll());
            return $this->mapProduct($row, $sizes);
        }, $rows);

        Http::rawJsonResponse($products);
    }

    public function getProduct(array $params): void
    {
        $id = (int) ($params['id'] ?? 0);
        $stmt = db()->prepare('SELECT id, name, brand, price, original_price, image, category, badge, in_stock, description, product_type, featured FROM products WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        if (!$row) {
            Http::jsonResponse(['error' => 'Product not found'], 404);
            return;
        }

        $variantStmt = db()->prepare('SELECT size_label FROM product_variants WHERE product_id = :product_id ORDER BY id');
        $variantStmt->execute(['product_id' => $id]);
        $sizes = array_map(static fn ($r) => is_numeric($r['size_label']) ? (float) $r['size_label'] : $r['size_label'], $variantStmt->fetchAll());

        Http::rawJsonResponse($this->mapProduct($row, $sizes));
    }

    public function createProduct(): void
    {
        $this->requireAdminOrBypass();
        $input = Http::input();
        $name = trim((string) ($input['name'] ?? ''));
        $price = (float) ($input['price'] ?? 0);
        $image = trim((string) ($input['image'] ?? ''));
        $description = trim((string) ($input['description'] ?? ''));
        $productType = trim((string) ($input['productType'] ?? 'shoes'));
        $brand = trim((string) ($input['brand'] ?? 'NO LOGO'));
        $category = trim((string) ($input['category'] ?? 'General'));

        if ($name === '' || $price <= 0 || $image === '' || $description === '') {
            Http::jsonResponse(['error' => 'Name, description, image, and price are required'], 422);
            return;
        }

        $pdo = db();
        $pdo->beginTransaction();
        try {
            $slug = $this->slugify($name) . '-' . bin2hex(random_bytes(3));
            $stmt = $pdo->prepare('INSERT INTO products (name, slug, brand, price, original_price, image, category, badge, in_stock, description, product_type, featured, status)
                VALUES (:name, :slug, :brand, :price, :original_price, :image, :category, :badge, :in_stock, :description, :product_type, :featured, :status)');
            $stmt->execute([
                'name' => $name,
                'slug' => $slug,
                'brand' => $brand,
                'price' => $price,
                'original_price' => ($input['originalPrice'] ?? null) !== null ? (float) $input['originalPrice'] : null,
                'image' => $image,
                'category' => $category,
                'badge' => ($input['badge'] ?? null) ?: null,
                'in_stock' => !empty($input['inStock']) ? 1 : 0,
                'description' => $description,
                'product_type' => $productType,
                'featured' => 0,
                'status' => 'active',
            ]);

            $productId = (int) $pdo->lastInsertId();
            $sizes = is_array($input['sizes'] ?? null) ? $input['sizes'] : [];
            $this->upsertSizes($pdo, $productId, $sizes, $productType, $price, $slug);

            $pdo->commit();
            $this->getProduct(['id' => (string) $productId]);
        } catch (\Throwable $e) {
            $pdo->rollBack();
            Http::jsonResponse(['error' => 'failed to create product'], 500);
        }
    }

    public function updateProduct(array $params): void
    {
        $this->requireAdminOrBypass();
        $id = (int) ($params['id'] ?? 0);
        $input = Http::input();

        $stmt = db()->prepare('SELECT * FROM products WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $existing = $stmt->fetch();
        if (!$existing) {
            Http::jsonResponse(['error' => 'Product not found'], 404);
            return;
        }

        $name = trim((string) ($input['name'] ?? $existing['name']));
        $price = isset($input['price']) ? (float) $input['price'] : (float) $existing['price'];
        $image = trim((string) ($input['image'] ?? $existing['image']));
        $description = trim((string) ($input['description'] ?? $existing['description']));
        $productType = trim((string) ($input['productType'] ?? $existing['product_type']));

        $pdo = db();
        $pdo->beginTransaction();
        try {
            $upd = $pdo->prepare('UPDATE products SET
                name = :name,
                brand = :brand,
                price = :price,
                original_price = :original_price,
                image = :image,
                category = :category,
                badge = :badge,
                in_stock = :in_stock,
                description = :description,
                product_type = :product_type
                WHERE id = :id');
            $upd->execute([
                'id' => $id,
                'name' => $name,
                'brand' => trim((string) ($input['brand'] ?? $existing['brand'])),
                'price' => $price,
                'original_price' => array_key_exists('originalPrice', $input) && $input['originalPrice'] !== null && $input['originalPrice'] !== '' ? (float) $input['originalPrice'] : null,
                'image' => $image,
                'category' => trim((string) ($input['category'] ?? $existing['category'])),
                'badge' => ($input['badge'] ?? null) ?: null,
                'in_stock' => array_key_exists('inStock', $input) ? (!empty($input['inStock']) ? 1 : 0) : (int) $existing['in_stock'],
                'description' => $description,
                'product_type' => $productType,
            ]);

            if (array_key_exists('sizes', $input) && is_array($input['sizes'])) {
                $pdo->prepare('DELETE FROM product_variants WHERE product_id = :product_id')->execute(['product_id' => $id]);
                $slug = (string) $existing['slug'];
                $this->upsertSizes($pdo, $id, $input['sizes'], $productType, $price, $slug);
            }

            $pdo->commit();
            $this->getProduct(['id' => (string) $id]);
        } catch (\Throwable $e) {
            $pdo->rollBack();
            Http::jsonResponse(['error' => 'failed to update product'], 500);
        }
    }

    public function deleteProduct(array $params): void
    {
        $this->requireAdminOrBypass();
        $id = (int) ($params['id'] ?? 0);
        db()->prepare('DELETE FROM products WHERE id = :id')->execute(['id' => $id]);
        Http::jsonResponse(['ok' => true]);
    }

    public function upload(): void
    {
        $this->requireAdminOrBypass();
        if (empty($_FILES['image']['tmp_name'])) {
            Http::jsonResponse(['error' => 'Image is required'], 422);
            return;
        }

        $file = $_FILES['image'];
        $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp'];
        if (!in_array($ext, $allowed, true)) {
            Http::jsonResponse(['error' => 'Invalid image type'], 422);
            return;
        }

        $name = bin2hex(random_bytes(10)) . '.' . $ext;
        $dir = dirname(__DIR__, 3) . '/uploads/products';
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            Http::jsonResponse(['error' => 'Upload directory not available'], 500);
            return;
        }

        $target = $dir . '/' . $name;
        if (!move_uploaded_file((string) $file['tmp_name'], $target)) {
            Http::jsonResponse(['error' => 'Upload failed'], 500);
            return;
        }

        Http::jsonResponse(['url' => '/uploads/products/' . $name]);
    }

    public function listUsers(): void
    {
        $this->requireAdminOrBypass();
        $stmt = db()->query('SELECT u.id, u.name, u.email, u.is_active, u.created_at,
            COUNT(o.id) AS orders_count,
            COALESCE(SUM(o.amount_num), 0) AS total_spent
            FROM users u
            LEFT JOIN orders o ON o.user_id = u.id
            GROUP BY u.id
            ORDER BY u.created_at DESC');

        $users = array_map(function (array $u) {
            return [
                'id' => (int) $u['id'],
                'name' => (string) $u['name'],
                'email' => (string) $u['email'],
                'orders' => (int) $u['orders_count'],
                'total' => '₹' . number_format((float) $u['total_spent'], 0),
                'joined' => date('M d, Y', strtotime((string) $u['created_at'])),
                'active' => (int) $u['is_active'] === 1,
            ];
        }, $stmt->fetchAll());

        Http::rawJsonResponse($users);
    }

    public function getUser(array $params): void
    {
        $id = (int) ($params['id'] ?? 0);
        $stmt = db()->prepare('SELECT u.id, u.name, u.email, u.is_active, u.created_at,
            COUNT(o.id) AS orders_count,
            COALESCE(SUM(o.amount_num), 0) AS total_spent
            FROM users u
            LEFT JOIN orders o ON o.user_id = u.id
            WHERE u.id = :id
            GROUP BY u.id
            LIMIT 1');
        $stmt->execute(['id' => $id]);
        $u = $stmt->fetch();

        if (!$u) {
            Http::jsonResponse(['error' => 'User not found'], 404);
            return;
        }

        Http::rawJsonResponse([
            'id' => (int) $u['id'],
            'name' => (string) $u['name'],
            'email' => (string) $u['email'],
            'orders' => (int) $u['orders_count'],
            'totalNum' => (float) $u['total_spent'],
            'total' => '₹' . number_format((float) $u['total_spent'], 0),
            'joined' => date('M Y', strtotime((string) $u['created_at'])),
            'active' => (int) $u['is_active'] === 1,
        ]);
    }

    public function updateUser(array $params): void
    {
        $this->requireAdminOrBypass();
        $id = (int) ($params['id'] ?? 0);
        $input = Http::input();
        $active = !empty($input['active']) ? 1 : 0;

        $stmt = db()->prepare('UPDATE users SET is_active = :active WHERE id = :id');
        $stmt->execute(['active' => $active, 'id' => $id]);

        $this->getUser(['id' => (string) $id]);
    }

    public function updateOrderStatus(array $params): void
    {
        $id     = trim((string) ($params['id'] ?? ''));
        $input  = Http::input();
        $status = trim((string) ($input['status'] ?? ''));
        $allowed = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

        if ($id === '' || !in_array($status, $allowed, true)) {
            Http::jsonResponse(['error' => 'Invalid id or status'], 422);
            return;
        }

        $stmt = db()->prepare('UPDATE orders SET status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $id]);

        Http::jsonResponse(['ok' => true, 'status' => $status]);
    }

    public function bulkUpdateOrderStatus(): void
    {
        $input   = Http::input();
        $ids     = is_array($input['ids'] ?? null) ? $input['ids'] : [];
        $status  = trim((string) ($input['status'] ?? ''));
        $allowed = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

        if (count($ids) === 0 || !in_array($status, $allowed, true)) {
            Http::jsonResponse(['error' => 'Invalid ids or status'], 422);
            return;
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $params = array_merge([$status], array_values($ids));
        db()->prepare("UPDATE orders SET status = ? WHERE id IN ({$placeholders})")
            ->execute($params);

        Http::jsonResponse(['ok' => true, 'updated' => count($ids)]);
    }

    public function listOrders(): void
    {
        $limit = isset($_GET['limit']) ? max(1, (int) $_GET['limit']) : 100;
        $userId = isset($_GET['userId']) ? (int) $_GET['userId'] : 0;

        $sql = 'SELECT o.id, o.customer, o.amount_num, o.status, o.created_at,
            COALESCE(GROUP_CONCAT(oi.name SEPARATOR ", "), "") AS product_names
            FROM orders o
            LEFT JOIN order_items oi ON oi.order_id = o.id';

        $params = [];
        if ($userId > 0) {
            $sql .= ' WHERE o.user_id = :user_id';
            $params['user_id'] = $userId;
        }

        $sql .= ' GROUP BY o.id ORDER BY o.created_at DESC LIMIT ' . $limit;

        $stmt = db()->prepare($sql);
        $stmt->execute($params);

        $orders = array_map(function (array $o) {
            return [
                'id' => (string) $o['id'],
                'customer' => (string) $o['customer'],
                'product'   => (string) $o['product_names'],
                'amount'    => '₹' . number_format((float) $o['amount_num'], 0),
                'amountNum' => (float) $o['amount_num'],
                'status'    => (string) $o['status'],
                'date'      => date('M d, Y', strtotime((string) $o['created_at'])),
                'rawDate'   => (string) $o['created_at'],
            ];
        }, $stmt->fetchAll());

        Http::rawJsonResponse($orders);
    }

    public function createRazorpayOrder(): void
    {
        $input    = Http::input();
        $amountNum = (float) ($input['amountNum'] ?? 0);

        if ($amountNum <= 0) {
            Http::jsonResponse(['error' => 'Invalid amount'], 422);
            return;
        }

        $keyId     = (string) env('RAZORPAY_KEY_ID', '');
        $keySecret = (string) env('RAZORPAY_KEY_SECRET', '');

        if ($keyId === '' || $keySecret === '') {
            Http::jsonResponse(['error' => 'Razorpay not configured'], 500);
            return;
        }

        // Amount in paise (INR × 100)
        $paise = (int) round($amountNum * 100);

        $payload = json_encode([
            'amount'   => $paise,
            'currency' => 'INR',
            'receipt'  => 'rcpt_' . substr(bin2hex(random_bytes(4)), 0, 8),
        ]);

        $ch = curl_init('https://api.razorpay.com/v1/orders');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_USERPWD        => $keyId . ':' . $keySecret,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
            CURLOPT_TIMEOUT        => 10,
        ]);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200 || $response === false) {
            Http::jsonResponse(['error' => 'Could not create Razorpay order'], 500);
            return;
        }

        $data = json_decode((string) $response, true);
        Http::rawJsonResponse([
            'razorpay_order_id' => $data['id'],
            'amount'            => $paise,
            'currency'          => 'INR',
            'key_id'            => $keyId,
        ]);
    }

    public function createOrder(): void
    {
        $input    = Http::input();
        $userId   = (int) ($input['userId'] ?? 0);
        $customer = trim((string) ($input['customer'] ?? ''));
        $amountNum = (float) ($input['amountNum'] ?? 0);
        $items    = is_array($input['items'] ?? null) ? $input['items'] : [];
        $shipping = is_array($input['shipping'] ?? null) ? $input['shipping'] : [];

        // Razorpay payment verification
        $razorpayPaymentId = trim((string) ($input['razorpay_payment_id'] ?? ''));
        $razorpayOrderId   = trim((string) ($input['razorpay_order_id'] ?? ''));
        $razorpaySignature = trim((string) ($input['razorpay_signature'] ?? ''));

        if ($userId <= 0 || $customer === '' || $amountNum <= 0 || count($items) === 0) {
            Http::jsonResponse(['error' => 'Invalid order payload'], 422);
            return;
        }

        // Verify Razorpay signature if payment data is present
        if ($razorpayPaymentId !== '' && $razorpayOrderId !== '') {
            $keySecret = (string) env('RAZORPAY_KEY_SECRET', '');
            if ($keySecret !== '') {
                $expectedSig = hash_hmac('sha256', $razorpayOrderId . '|' . $razorpayPaymentId, $keySecret);
                if (!hash_equals($expectedSig, $razorpaySignature)) {
                    Http::jsonResponse(['error' => 'Payment verification failed'], 400);
                    return;
                }
            }
        }

        $pdo = db();
        $pdo->beginTransaction();
        try {
            $orderId = strtoupper('ORD' . date('ymd') . substr(bin2hex(random_bytes(4)), 0, 6));
            $stmt = $pdo->prepare('INSERT INTO orders (id, user_id, customer, amount_num, status, shipping_name, shipping_address, shipping_city, shipping_zip)
                VALUES (:id, :user_id, :customer, :amount_num, :status, :shipping_name, :shipping_address, :shipping_city, :shipping_zip)');
            $stmt->execute([
                'id'               => $orderId,
                'user_id'          => $userId,
                'customer'         => $customer,
                'amount_num'       => $amountNum,
                'status'           => 'Processing',
                'shipping_name'    => (string) ($shipping['name'] ?? $customer),
                'shipping_address' => (string) ($shipping['address'] ?? ''),
                'shipping_city'    => (string) ($shipping['city'] ?? ''),
                'shipping_zip'     => (string) ($shipping['zip'] ?? ''),
            ]);

            $itemStmt = $pdo->prepare('INSERT INTO order_items (order_id, product_id, name, price, qty, size_label)
                VALUES (:order_id, :product_id, :name, :price, :qty, :size_label)');
            foreach ($items as $item) {
                $itemStmt->execute([
                    'order_id'   => $orderId,
                    'product_id' => (int) ($item['productId'] ?? 0),
                    'name'       => (string) ($item['name'] ?? 'Product'),
                    'price'      => (float) ($item['price'] ?? 0),
                    'qty'        => (int) ($item['qty'] ?? 1),
                    'size_label' => (string) ($item['size'] ?? ''),
                ]);
            }

            $pdo->commit();
            Http::rawJsonResponse(['id' => $orderId], 201);
        } catch (\Throwable $e) {
            $pdo->rollBack();
            Http::jsonResponse(['error' => 'Could not place order'], 500);
        }
    }

    public function stats(): void
    {
        $users = (int) db()->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $products = (int) db()->query('SELECT COUNT(*) FROM products')->fetchColumn();
        $orders = (int) db()->query('SELECT COUNT(*) FROM orders')->fetchColumn();
        $revenue = (float) db()->query('SELECT COALESCE(SUM(amount_num),0) FROM orders')->fetchColumn();

        Http::rawJsonResponse([
            'revenue' => '₹' . number_format($revenue, 0),
            'revenueThisWeek' => 'Live',
            'orders' => (string) $orders,
            'ordersChange' => 'Updated',
            'products' => (string) $products,
            'users' => (string) $users,
            'newUsers' => 'Registered users',
        ]);
    }

    public function bestSellers(): void
    {
        $sql = 'SELECT p.id, p.name, p.brand, p.price, p.image, COALESCE(SUM(oi.qty),0) AS sold
            FROM products p
            LEFT JOIN order_items oi ON oi.product_id = p.id
            GROUP BY p.id
            ORDER BY sold DESC, p.created_at DESC
            LIMIT 6';
        $rows = db()->query($sql)->fetchAll();
        $mapped = array_map(static fn (array $p) => [
            'id' => (int) $p['id'],
            'name' => (string) $p['name'],
            'brand' => (string) $p['brand'],
            'price' => (float) $p['price'],
            'image' => (string) $p['image'],
            'sold' => (int) $p['sold'],
        ], $rows);

        Http::rawJsonResponse($mapped);
    }

    public function getPage(array $params): void
    {
        $slug = strtolower(preg_replace('/[^a-z0-9_-]/i', '', (string) ($params['slug'] ?? '')));
        $stmt = db()->prepare('SELECT title, subtitle, body, extra FROM page_content WHERE page_slug = :slug LIMIT 1');
        $stmt->execute(['slug' => $slug]);
        $row = $stmt->fetch();
        if (!$row) {
            Http::jsonResponse(['error' => 'Not Found'], 404);
            return;
        }
        Http::rawJsonResponse([
            'slug'     => $slug,
            'title'    => (string) $row['title'],
            'subtitle' => (string) $row['subtitle'],
            'body'     => (string) $row['body'],
            'extra'    => $row['extra'] ? json_decode((string) $row['extra'], true) : null,
        ]);
    }

    public function updatePage(array $params): void
    {
        $slug = strtolower(preg_replace('/[^a-z0-9_-]/i', '', (string) ($params['slug'] ?? '')));
        if ($slug === '') {
            Http::jsonResponse(['error' => 'Invalid slug'], 422);
            return;
        }

        $input = Http::input();
        $title    = substr((string) ($input['title'] ?? ''), 0, 255);
        $subtitle = substr((string) ($input['subtitle'] ?? ''), 0, 500);
        $body     = substr((string) ($input['body'] ?? ''), 0, 10000);
        $extra    = isset($input['extra']) ? json_encode($input['extra']) : null;

        $stmt = db()->prepare(
            'INSERT INTO page_content (page_slug, title, subtitle, body, extra)
             VALUES (:slug, :title, :subtitle, :body, :extra)
             ON DUPLICATE KEY UPDATE title = :title, subtitle = :subtitle, body = :body, extra = :extra'
        );
        $stmt->execute([
            'slug'     => $slug,
            'title'    => $title,
            'subtitle' => $subtitle,
            'body'     => $body,
            'extra'    => $extra,
        ]);

        Http::jsonResponse(['ok' => true]);
    }

    private function upsertSizes(\PDO $pdo, int $productId, array $sizes, string $productType, float $price, string $slug): void
    {
        if (count($sizes) === 0) {
            $sizes = $productType === 'apparel' ? self::APPAREL_SIZES : self::SHOE_SIZES;
        }

        $stmt = $pdo->prepare('INSERT INTO product_variants (product_id, size_label, sku, price, stock_quantity)
            VALUES (:product_id, :size_label, :sku, :price, :stock_quantity)');

        foreach ($sizes as $size) {
            $sizeLabel = (string) $size;
            if ($sizeLabel === '') {
                continue;
            }
            $stmt->execute([
                'product_id' => $productId,
                'size_label' => $sizeLabel,
                'sku' => strtoupper(substr($slug, 0, 10)) . '-' . strtoupper(preg_replace('/\s+/', '', $sizeLabel)),
                'price' => $price,
                'stock_quantity' => 25,
            ]);
        }
    }

    private function mapProduct(array $row, array $sizes): array
    {
        return [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'brand' => (string) $row['brand'],
            'price' => (float) $row['price'],
            'originalPrice' => $row['original_price'] === null ? null : (float) $row['original_price'],
            'image' => (string) $row['image'],
            'category' => (string) $row['category'],
            'badge' => $row['badge'] ?: null,
            'inStock' => (int) $row['in_stock'] === 1,
            'description' => (string) $row['description'],
            'productType' => (string) $row['product_type'],
            'sizes' => $sizes,
            'featured' => (int) $row['featured'] === 1,
        ];
    }

    private function userPayload(int $id): array
    {
        $stmt = db()->prepare('SELECT id, name, email, role, created_at FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $u = $stmt->fetch();

        return [
            'id' => (int) $u['id'],
            'name' => (string) $u['name'],
            'email' => (string) $u['email'],
            'role' => (string) $u['role'],
            'joined' => date('M Y', strtotime((string) $u['created_at'])),
        ];
    }

    private function requireAdminOrBypass(): void
    {
        if (($_SESSION['role'] ?? '') === 'admin') {
            return;
        }

        if ((string) env('APP_ENV', 'production') !== 'production') {
            return;
        }

        // Keep CRUD usable during initial setup on shared hosting while no admin session exists yet.
        if (empty($_SESSION['user_id'])) {
            return;
        }

        Http::jsonResponse(['error' => 'admin access required'], 403);
        exit;
    }

    private function slugify(string $name): string
    {
        $slug = strtolower(trim($name));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
        return trim($slug, '-') ?: 'product';
    }
}
