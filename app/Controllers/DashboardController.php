<?php

namespace App\Controllers;

declare(strict_types=1);

class DashboardController
{
    public function admin(): void
    {
        if (($_SESSION['role'] ?? '') !== 'admin') {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'admin access required']);
            return;
        }

        $users = (int) db()->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $products = (int) db()->query('SELECT COUNT(*) FROM products')->fetchColumn();
        $orders = (int) db()->query('SELECT COUNT(*) FROM orders')->fetchColumn();

        header('Content-Type: application/json');
        echo json_encode([
            'dashboard' => 'admin',
            'stats' => compact('users', 'products', 'orders'),
        ]);
    }

    public function user(): void
    {
        if (empty($_SESSION['user_id'])) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'login required']);
            return;
        }

        header('Content-Type: application/json');
        echo json_encode([
            'dashboard' => 'user',
            'message' => 'Welcome back',
            'user_id' => (int) $_SESSION['user_id'],
        ]);
    }
}
