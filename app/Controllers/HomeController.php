<?php

namespace App\Controllers;

declare(strict_types=1);

class HomeController
{
    public function index(): void
    {
        header('Content-Type: application/json');
        echo json_encode([
            'app' => env('APP_NAME', 'NO LOGO JUST VIBE'),
            'status' => 'ok',
            'message' => 'PHP backend is running.',
        ]);
    }
}
