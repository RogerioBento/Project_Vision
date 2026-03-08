<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Odontograma.php';
require_once __DIR__ . '/../models/Paciente.php';

class OdontogramaController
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

    public function getByPaciente(int $pacienteId): void
    {
        header('Content-Type: application/json');
        $paciente = Paciente::findById($pacienteId);
        if (!$paciente) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Paciente não encontrado.']);
            return;
        }
        $items = Odontograma::getByPaciente($pacienteId);
        echo json_encode(['success' => true, 'data' => $items]);
    }

    public function create(): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($input['paciente_id']) || empty($input['dente'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Paciente e dente são obrigatórios.']);
            return;
        }
        try {
            $id = Odontograma::create($input);
            echo json_encode(['success' => true, 'data' => ['id' => $id]]);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Erro ao registrar.']);
        }
    }

    public function update(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $item = Odontograma::findById($id);
        if (!$item) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Registro não encontrado.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        Odontograma::update($id, $input);
        echo json_encode(['success' => true]);
    }

    public function delete(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $item = Odontograma::findById($id);
        if (!$item) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Registro não encontrado.']);
            return;
        }
        Odontograma::delete($id);
        echo json_encode(['success' => true]);
    }
}
