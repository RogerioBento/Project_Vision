<?php

require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Usuario.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthController
{
    public function login(): void
    {
        header('Content-Type: application/json');

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $email = isset($input['email']) ? trim(filter_var($input['email'], FILTER_SANITIZE_EMAIL)) : '';
        $senha = $input['senha'] ?? '';

        if (empty($email) || empty($senha)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'E-mail e senha são obrigatórios.']);
            return;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'E-mail inválido.']);
            return;
        }

        $usuario = Usuario::findByEmail($email);
        if (!$usuario) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Credenciais inválidas.']);
            return;
        }

        if (!$usuario->ativo) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Usuário inativo.']);
            return;
        }

        if (!password_verify($senha, $usuario->senha)) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Credenciais inválidas.']);
            return;
        }

        $payload = [
            'id' => (int) $usuario->id,
            'nome' => $usuario->nome,
            'cargo' => $usuario->cargo,
            'iat' => time(),
            'exp' => time() + JWT_EXPIRATION,
        ];
        $token = JWT::encode($payload, JWT_SECRET, 'HS256');

        $user = [
            'id' => (int) $usuario->id,
            'nome' => $usuario->nome,
            'cargo' => $usuario->cargo,
        ];

        echo json_encode([
            'success' => true,
            'data' => [
                'token' => $token,
                'user' => $user,
            ],
        ]);
    }

    public function me(object $auth): void
    {
        header('Content-Type: application/json');

        $usuario = Usuario::findById($auth->id);
        if (!$usuario || !$usuario->ativo) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado ou inativo.']);
            return;
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'id' => (int) $usuario->id,
                'nome' => $usuario->nome,
                'email' => $usuario->email,
                'cargo' => $usuario->cargo,
            ],
        ]);
    }

    public function logout(): void
    {
        header('Content-Type: application/json');
        echo json_encode(['success' => true, 'message' => 'Logout realizado.']);
    }
}
