<?php

namespace App\Controllers;

declare(strict_types=1);

class PaymentController
{
    public function createOrder(): void
    {
        $amountRupees = (float) ($_POST['amount'] ?? 0);
        if ($amountRupees <= 0) {
            $this->json(['error' => 'amount is required'], 422);
            return;
        }

        $amountPaise = (int) round($amountRupees * 100);

        $payload = [
            'amount' => $amountPaise,
            'currency' => 'INR',
            'receipt' => 'rcpt_' . time(),
            'notes' => ['source' => 'NO LOGO JUST VIBE'],
        ];

        $keyId = (string) env('RAZORPAY_KEY_ID', '');
        $keySecret = (string) env('RAZORPAY_KEY_SECRET', '');

        if ($keyId === '' || $keySecret === '') {
            $this->json(['error' => 'Razorpay credentials missing in .env'], 500);
            return;
        }

        $ch = curl_init('https://api.razorpay.com/v1/orders');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_USERPWD => $keyId . ':' . $keySecret,
            CURLOPT_TIMEOUT => 30,
        ]);

        $response = curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($response === false || $status >= 400) {
            $this->json(['error' => 'Failed to create Razorpay order'], 502);
            return;
        }

        $data = json_decode($response, true) ?: [];
        $this->json(['order' => $data]);
    }

    public function verifySignature(): void
    {
        $orderId = (string) ($_POST['razorpay_order_id'] ?? '');
        $paymentId = (string) ($_POST['razorpay_payment_id'] ?? '');
        $signature = (string) ($_POST['razorpay_signature'] ?? '');

        if ($orderId === '' || $paymentId === '' || $signature === '') {
            $this->json(['error' => 'Missing payment verification fields'], 422);
            return;
        }

        $generated = hash_hmac('sha256', $orderId . '|' . $paymentId, (string) env('RAZORPAY_KEY_SECRET', ''));
        if (!hash_equals($generated, $signature)) {
            $this->json(['error' => 'Invalid signature'], 400);
            return;
        }

        $this->json(['message' => 'Payment verified']);
    }

    private function json(array $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
