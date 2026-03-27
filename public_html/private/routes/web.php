<?php

declare(strict_types=1);

use App\Controllers\ApiController;

$router->get('/api/health', [ApiController::class, 'health']);

$router->post('/api/auth/signup', [ApiController::class, 'signup']);
$router->post('/api/auth/login', [ApiController::class, 'login']);
$router->post('/api/auth/logout', [ApiController::class, 'logout']);
$router->post('/api/auth/send-otp', [ApiController::class, 'sendOtp']);
$router->post('/api/auth/verify-otp', [ApiController::class, 'verifyOtp']);

$router->get('/api/products', [ApiController::class, 'listProducts']);
$router->get('/api/products/{id}', [ApiController::class, 'getProduct']);
$router->post('/api/products', [ApiController::class, 'createProduct']);
$router->put('/api/products/{id}', [ApiController::class, 'updateProduct']);
$router->delete('/api/products/{id}', [ApiController::class, 'deleteProduct']);
$router->post('/api/upload', [ApiController::class, 'upload']);

$router->get('/api/users', [ApiController::class, 'listUsers']);
$router->get('/api/users/{id}', [ApiController::class, 'getUser']);
$router->put('/api/users/{id}', [ApiController::class, 'updateUser']);

$router->get('/api/orders', [ApiController::class, 'listOrders']);
$router->post('/api/orders', [ApiController::class, 'createOrder']);
$router->put('/api/orders/{id}/status', [ApiController::class, 'updateOrderStatus']);
$router->post('/api/orders/bulk-status', [ApiController::class, 'bulkUpdateOrderStatus']);
$router->post('/api/razorpay/create-order', [ApiController::class, 'createRazorpayOrder']);

$router->get('/api/stats', [ApiController::class, 'stats']);
$router->get('/api/stats/bestsellers', [ApiController::class, 'bestSellers']);

$router->get('/api/pages/{slug}', [ApiController::class, 'getPage']);
$router->put('/api/pages/{slug}', [ApiController::class, 'updatePage']);

$router->get('/api/settings', [ApiController::class, 'getSettings']);
$router->post('/api/settings', [ApiController::class, 'updateSettings']);
