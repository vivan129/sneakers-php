<?php

declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\DashboardController;
use App\Controllers\HomeController;
use App\Controllers\PaymentController;
use App\Controllers\ProductController;

$router->get('/', [HomeController::class, 'index']);

$router->post('/auth/signup', [AuthController::class, 'signup']);
$router->post('/auth/login', [AuthController::class, 'login']);
$router->post('/auth/logout', [AuthController::class, 'logout']);

$router->get('/products', [ProductController::class, 'list']);
$router->post('/products', [ProductController::class, 'create']);

$router->post('/payments/create-order', [PaymentController::class, 'createOrder']);
$router->post('/payments/verify-signature', [PaymentController::class, 'verifySignature']);

$router->get('/dashboard/admin', [DashboardController::class, 'admin']);
$router->get('/dashboard/user', [DashboardController::class, 'user']);
