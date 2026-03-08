<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Pagamento.php';
require_once __DIR__ . '/../models/Paciente.php';

class PagamentoController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        $pacienteId = isset($_GET['paciente_id']) ? (int) $_GET['paciente_id'] : null;
        $inicio = isset($_GET['inicio']) ? trim($_GET['inicio']) : null;
        $fim = isset($_GET['fim']) ? trim($_GET['fim']) : null;
        $metodo = isset($_GET['metodo']) ? trim($_GET['metodo']) : null;
        $parcelado = isset($_GET['parcelado']) ? trim($_GET['parcelado']) : null;
        $page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
        $result = Pagamento::list($this->auth, $pacienteId, $inicio, $fim, $metodo, $parcelado, $page);
        echo json_encode(['success' => true, 'data' => $result]);
    }

    public function get(int $id): void
    {
        header('Content-Type: application/json');
        $row = Pagamento::findById($id, $this->auth);
        if (!$row) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Pagamento não encontrado.']);
            return;
        }
        echo json_encode(['success' => true, 'data' => $row]);
    }

    public function create(): void
    {
        header('Content-Type: application/json');
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if (empty($input['paciente_id']) || empty($input['valor_total'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Paciente e valor são obrigatórios.']);
            return;
        }
        try {
            $id = Pagamento::create($this->auth, $input);
            echo json_encode(['success' => true, 'data' => ['id' => $id]]);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Erro ao criar pagamento.']);
        }
    }

    public function update(int $id): void
    {
        header('Content-Type: application/json');
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!Pagamento::update($id, $this->auth, $input)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Pagamento não encontrado.']);
            return;
        }
        echo json_encode(['success' => true]);
    }

    public function delete(int $id): void
    {
        header('Content-Type: application/json');
        if (!Pagamento::delete($id, $this->auth)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Pagamento não encontrado.']);
            return;
        }
        echo json_encode(['success' => true]);
    }
}
