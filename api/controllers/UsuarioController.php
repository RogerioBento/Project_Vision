<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Usuario.php';

class UsuarioController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    private function requireAdmin(): bool
    {
        if ($this->auth->cargo !== 'ADMIN') {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['success' => false, 'message' => 'Acesso restrito a administradores.']);
            return false;
        }
        return true;
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        $data = Usuario::listAll();
        echo json_encode(['success' => true, 'data' => $data]);
    }

    public function get(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        $u = Usuario::findById($id);
        if (!$u) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado.']);
            return;
        }
        echo json_encode(['success' => true, 'data' => $u]);
    }

    public function create(): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $nome = trim($input['nome'] ?? '');
        $email = trim($input['email'] ?? '');
        $senha = $input['senha'] ?? '';
        $cargo = $input['cargo'] ?? 'RECEPCIONISTA';

        if ($nome === '' || $email === '' || $senha === '') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nome, e-mail e senha são obrigatórios.']);
            return;
        }
        if (!in_array($cargo, ['ADMIN', 'DENTISTA', 'RECEPCIONISTA'], true)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Cargo inválido.']);
            return;
        }
        if (Usuario::findByEmail($email)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'E-mail já cadastrado.']);
            return;
        }

        $id = Usuario::create(['nome' => $nome, 'email' => $email, 'senha' => $senha, 'cargo' => $cargo]);
        $u = Usuario::findById($id);
        echo json_encode(['success' => true, 'data' => $u]);
    }

    public function update(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        $u = Usuario::findById($id);
        if (!$u) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado.']);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $nome = isset($input['nome']) ? trim($input['nome']) : $u->nome;
        $email = isset($input['email']) ? trim($input['email']) : $u->email;
        $cargo = $input['cargo'] ?? $u->cargo;
        $senha = $input['senha'] ?? '';
        $ativo = isset($input['ativo']) ? (bool) $input['ativo'] : (bool) $u->ativo;

        if ($nome === '') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nome é obrigatório.']);
            return;
        }
        if (!in_array($cargo, ['ADMIN', 'DENTISTA', 'RECEPCIONISTA'], true)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Cargo inválido.']);
            return;
        }
        $outro = Usuario::findByEmail($email);
        if ($outro && (int) $outro->id !== $id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'E-mail já cadastrado para outro usuário.']);
            return;
        }

        $data = ['nome' => $nome, 'email' => $email, 'cargo' => $cargo, 'ativo' => $ativo];
        if ($senha !== '') $data['senha'] = $senha;
        Usuario::update($id, $data);
        echo json_encode(['success' => true, 'data' => Usuario::findById($id)]);
    }

    public function delete(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        if ((int) $this->auth->id === $id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Não é possível excluir o próprio usuário.']);
            return;
        }
        $u = Usuario::findById($id);
        if (!$u) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado.']);
            return;
        }
        Usuario::delete($id);
        echo json_encode(['success' => true, 'message' => 'Usuário excluído.']);
    }

    public function toggleAtivo(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->requireAdmin()) return;
        if ((int) $this->auth->id === $id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Não é possível desativar o próprio usuário.']);
            return;
        }
        $u = Usuario::findById($id);
        if (!$u) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Usuário não encontrado.']);
            return;
        }
        Usuario::toggleAtivo($id);
        echo json_encode(['success' => true, 'data' => Usuario::findById($id)]);
    }
}
