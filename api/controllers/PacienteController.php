<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Paciente.php';
require_once __DIR__ . '/../models/Usuario.php';
require_once __DIR__ . '/../utils/CpfHelper.php';

class PacienteController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    private function canEdit(): bool
    {
        return in_array($this->auth->cargo, ['ADMIN', 'DENTISTA'], true);
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        $search = isset($_GET['search']) ? trim($_GET['search']) : '';
        $page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
        $result = Paciente::list($search, $page);
        echo json_encode(['success' => true, 'data' => $result]);
    }

    public function get(int $id): void
    {
        header('Content-Type: application/json');
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        echo json_encode(['success' => true, 'data' => $paciente]);
    }

    public function create(): void
    {
        header('Content-Type: application/json');
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($input['nome']) || empty($input['data_nascimento'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nome e data de nascimento são obrigatórios.']);
            return;
        }
        $cpfDigits = isset($input['cpf']) ? preg_replace('/\D/', '', $input['cpf']) : '';
        if ($cpfDigits !== '' && !CpfHelper::validar($cpfDigits)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'CPF inválido.']);
            return;
        }
        $cpfPaganteDigits = isset($input['cpf_pagante']) ? preg_replace('/\D/', '', $input['cpf_pagante']) : '';
        if ($cpfPaganteDigits !== '' && !CpfHelper::validar($cpfPaganteDigits)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'CPF do pagante inválido.']);
            return;
        }
        try {
            $id = Paciente::create($input);
            echo json_encode(['success' => true, 'data' => ['id' => $id]]);
        } catch (Exception $e) {
            if (DEBUG) {
                $msg = $e->getMessage();
            } else {
                $msg = strpos($e->getMessage(), 'Duplicate') !== false ? 'CPF ou e-mail já cadastrado.' : 'Erro ao cadastrar paciente.';
            }
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => $msg]);
        }
    }

    public function update(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão para editar paciente.']);
            return;
        }
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($input['nome']) || empty($input['data_nascimento'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nome e data de nascimento são obrigatórios.']);
            return;
        }
        $cpfDigits = isset($input['cpf']) ? preg_replace('/\D/', '', $input['cpf']) : '';
        if ($cpfDigits !== '' && !CpfHelper::validar($cpfDigits)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'CPF inválido.']);
            return;
        }
        $cpfPaganteDigits = isset($input['cpf_pagante']) ? preg_replace('/\D/', '', $input['cpf_pagante']) : '';
        if ($cpfPaganteDigits !== '' && !CpfHelper::validar($cpfPaganteDigits)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'CPF do pagante inválido.']);
            return;
        }
        try {
            Paciente::update($id, $input);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Erro ao atualizar paciente.']);
        }
    }

    public function delete(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão para excluir paciente.']);
            return;
        }
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        Paciente::delete($id);
        echo json_encode(['success' => true]);
    }

    public function getOdontograma(int $id): void
    {
        header('Content-Type: application/json');
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        $itens = Paciente::getOdontograma($id);
        echo json_encode(['success' => true, 'data' => $itens]);
    }

    public function getPagamentos(int $id): void
    {
        header('Content-Type: application/json');
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        $itens = Paciente::getPagamentos($id);
        echo json_encode(['success' => true, 'data' => $itens]);
    }

    public function getAtendimentos(int $id): void
    {
        header('Content-Type: application/json');
        $paciente = Paciente::findById($id);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        $itens = Paciente::getAtendimentos($id);
        echo json_encode(['success' => true, 'data' => $itens]);
    }
}
