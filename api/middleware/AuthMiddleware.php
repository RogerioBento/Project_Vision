<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    public static function handle(): ?object
    {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

        if (!preg_match('/Bearer\s+(.+)/', $authHeader, $matches)) {
            return null;
        }

        $token = trim($matches[1]);
        if (empty($token)) {
            return null;
        }

        try {
            $decoded = JWT::decode($token, new Key(JWT_SECRET, 'HS256'));
            return (object) [
                'id' => (int) $decoded->id,
                'nome' => $decoded->nome,
                'cargo' => $decoded->cargo,
            ];
        } catch (Exception $e) {
            if (DEBUG) {
                error_log('JWT decode error: ' . $e->getMessage());
            }
            return null;
        }
    }
}
