<?php

namespace App\Controllers;

declare(strict_types=1);

use PDOException;

class AuthController
{
    public function signup(): void
    {
        $name = trim((string) ($_POST['name'] ?? ''));
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');

        if ($name === '' || $email === '' || $password === '') {
            $this->json(['error' => 'name, email and password are required'], 422);
            return;
        }

        try {
            $stmt = db()->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :password_hash, :role)');
            $stmt->execute([
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => 'user',
            ]);
        } catch (PDOException $e) {
            if ((int) $e->getCode() === 23000) {
                $this->json(['error' => 'email already exists'], 409);
                return;
            }
            throw $e;
        }

        $this->json(['message' => 'signup successful'], 201);
    }

    public function login(): void
    {
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $password = (string) ($_POST['password'] ?? '');

        $stmt = db()->prepare('SELECT id, name, email, role, password_hash FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, (string) $user['password_hash'])) {
            $this->json(['error' => 'invalid credentials'], 401);
            return;
        }

        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['role'] = (string) $user['role'];

        unset($user['password_hash']);
        $this->json(['message' => 'login successful', 'user' => $user]);
    }

    public function logout(): void
    {
        $_SESSION = [];
        session_destroy();
        $this->json(['message' => 'logout successful']);
    }

    private function json(array $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
