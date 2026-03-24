<?php

declare(strict_types=1);

use App\Core\Router;

error_reporting(E_ALL);
ini_set('display_errors', '0');

require_once __DIR__ . '/app/Config/env.php';
require_once __DIR__ . '/app/Config/db.php';
require_once __DIR__ . '/app/Core/Router.php';
require_once __DIR__ . '/app/Controllers/HomeController.php';
require_once __DIR__ . '/app/Controllers/AuthController.php';
require_once __DIR__ . '/app/Controllers/ProductController.php';
require_once __DIR__ . '/app/Controllers/PaymentController.php';
require_once __DIR__ . '/app/Controllers/DashboardController.php';

if (session_status() === PHP_SESSION_NONE) {
    session_name((string) env('SESSION_NAME', 'nljv_session'));
    session_start();
}

$router = new Router();
require __DIR__ . '/routes/web.php';

$router->dispatch($_SERVER['REQUEST_METHOD'] ?? 'GET', $_SERVER['REQUEST_URI'] ?? '/');
