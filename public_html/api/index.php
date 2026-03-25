<?php

declare(strict_types=1);

header('Content-Type: application/json');

try {
    require_once dirname(__DIR__) . '/private/bootstrap.php';
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'error'   => 'Server error',
        'message' => $e->getMessage(),
        'file'    => basename($e->getFile()),
        'line'    => $e->getLine(),
    ]);
    exit;
}
