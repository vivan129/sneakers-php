<?php
// Temporary diagnostic — DELETE after debugging

$webRoot  = __DIR__;
$private  = $webRoot . '/private';

$checks = [
    'php_version'      => PHP_VERSION,
    'web_root'         => $webRoot,
    'private_path'     => $private,
    'private_exists'   => is_dir($private),
    'bootstrap_exists' => file_exists($private . '/bootstrap.php'),
    'app_exists'       => is_dir($private . '/app'),
    'env_exists'       => file_exists($private . '/.env'),
];

try {
    require_once $private . '/app/Config/env.php';
    $checks['env_loaded'] = true;
    $checks['db_host']    = env('DB_HOST', '(not set)');
    $checks['db_name']    = env('DB_DATABASE', '(not set)');
    $checks['db_user']    = env('DB_USERNAME', '(not set)');
    require_once $private . '/app/Config/db.php';
    db();
    $checks['db_connection'] = 'OK';
} catch (\Throwable $e) {
    $checks['db_connection'] = 'FAILED: ' . $e->getMessage();
}

header('Content-Type: application/json');
echo json_encode($checks, JSON_PRETTY_PRINT);
