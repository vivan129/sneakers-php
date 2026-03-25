<?php
// ─── CREATE ADMIN USERS ───────────────────────────────────────────────────────
// Upload to: public_html/create_admins.php
// Run once in browser, then DELETE the file immediately.
// ─────────────────────────────────────────────────────────────────────────────

$admins = [
    [
        'name'     => 'Admin',
        'email'    => 'admin@nologojustvibe.in',
        'password' => 'Vibe@Admin2026',
    ],
    [
        'name'     => 'Zeroth',
        'email'    => 'zeroth@nologojustvibe.in',
        'password' => 'Vibe@Zero2026',
    ],
];

// ── DB config — reads from your .env automatically ───────────────────────────
$envPath = __DIR__ . '/private/.env';
$env = [];
if (file_exists($envPath)) {
    foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) continue;
        [$k, $v] = array_pad(explode('=', $line, 2), 2, '');
        $env[trim($k)] = trim(trim($v), "\"'");
    }
}

$host = $env['DB_HOST']     ?? 'localhost';
$db   = $env['DB_DATABASE'] ?? '';
$user = $env['DB_USERNAME'] ?? '';
$pass = $env['DB_PASSWORD'] ?? '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
} catch (PDOException $e) {
    die('<pre style="color:red">DB connection failed: ' . $e->getMessage() . '</pre>');
}

$stmt = $pdo->prepare(
    'INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES (:name, :email, :hash, "admin", 1)
     ON DUPLICATE KEY UPDATE
       name          = VALUES(name),
       password_hash = VALUES(password_hash),
       role          = "admin",
       is_active     = 1'
);

echo '<pre style="font-family:monospace;font-size:14px">';
echo "Creating admin accounts...\n\n";

foreach ($admins as $a) {
    $hash = password_hash($a['password'], PASSWORD_DEFAULT);
    $stmt->execute(['name' => $a['name'], 'email' => $a['email'], 'hash' => $hash]);
    echo "✓  {$a['name']}  |  {$a['email']}  |  {$a['password']}\n";
}

echo "\nDone. DELETE this file now: public_html/create_admins.php\n";
echo '</pre>';
