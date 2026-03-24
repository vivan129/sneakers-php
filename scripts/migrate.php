<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Config/env.php';
require_once dirname(__DIR__) . '/app/Config/db.php';

$pdo = db();
$migrationDir = dirname(__DIR__) . '/database/migrations';
$files = glob($migrationDir . '/*.sql');

if ($files === false) {
    fwrite(STDERR, "Unable to read migration directory.\n");
    exit(1);
}

sort($files);

$pdo->exec('CREATE TABLE IF NOT EXISTS schema_migrations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    filename VARCHAR(255) NOT NULL UNIQUE,
    migrated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

$doneStmt = $pdo->prepare('SELECT filename FROM schema_migrations WHERE filename = :filename LIMIT 1');
$markStmt = $pdo->prepare('INSERT INTO schema_migrations (filename) VALUES (:filename)');

foreach ($files as $file) {
    $filename = basename($file);

    $doneStmt->execute(['filename' => $filename]);
    if ($doneStmt->fetch()) {
        echo "Skipping {$filename} (already applied)\n";
        continue;
    }

    $sql = file_get_contents($file);
    if ($sql === false) {
        fwrite(STDERR, "Failed reading {$filename}\n");
        exit(1);
    }

    echo "Applying {$filename}...\n";
    $pdo->beginTransaction();
    try {
        $pdo->exec($sql);
        $markStmt->execute(['filename' => $filename]);
        $pdo->commit();
        echo "Applied {$filename}\n";
    } catch (Throwable $e) {
        $pdo->rollBack();
        fwrite(STDERR, "Migration failed for {$filename}: {$e->getMessage()}\n");
        exit(1);
    }
}

echo "All migrations complete.\n";
