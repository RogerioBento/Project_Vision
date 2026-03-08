<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Atendimento.php';
require_once __DIR__ . '/../models/Usuario.php';

class AtendimentoController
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

    private function canCreate(): bool
    {
        return in_array($this->auth->cargo, ['ADMIN', 'DENTISTA', 'RECEPCIONISTA'], true);
    }

    private function canAccessAtendimento(object $atendimento): bool
    {
        if ($this->auth->cargo === 'ADMIN') return true;
        if ($this->auth->cargo === 'DENTISTA' && (int) $atendimento->dentista_id === (int) $this->auth->id) return true;
        if ($this->auth->cargo === 'RECEPCIONISTA') return true;
        return false;
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        $status = isset($_GET['status']) ? trim($_GET['status']) : null;
        $dentistaId = isset($_GET['dentista_id']) ? (int) $_GET['dentista_id'] : null;
        $data = isset($_GET['data']) ? trim($_GET['data']) : null;
        $page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
        $result = Atendimento::list($this->auth, $status, $dentistaId, $data, $page);
        echo json_encode(['success' => true, 'data' => $result]);
    }

    public function get(int $id): void
    {
        header('Content-Type: application/json');
        $atendimento = Atendimento::findById($id);
        if (!$atendimento) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Atendimento não encontrado.']);
            return;
        }
        if (!$this->canAccessAtendimento($atendimento)) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        echo json_encode(['success' => true, 'data' => $atendimento]);
    }

    public function create(?array $input = null): void
    {
        header('Content-Type: application/json');
        if (!$this->canCreate()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        if ($input === null) {
            $input = json_decode(file_get_contents('php://input'), true) ?? [];
        }
        if (empty($input['paciente_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Paciente é obrigatório.']);
            return;
        }
        if ($this->auth->cargo === 'DENTISTA') {
            $input['dentista_id'] = $this->auth->id;
        } elseif (empty($input['dentista_id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Dentista é obrigatório.']);
            return;
        }
        try {
            $id = Atendimento::create($input);
            echo json_encode(['success' => true, 'data' => ['id' => $id]]);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Erro ao criar atendimento.']);
        }
    }

    /** POST /agenda — mesmo que create mas com is_agendado=1 */
    public function createAgenda(): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $input['is_agendado'] = true;
        $this->create($input);
    }

    public function update(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $atendimento = Atendimento::findById($id);
        if (!$atendimento || !$this->canAccessAtendimento($atendimento)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Atendimento não encontrado.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        if ($this->auth->cargo === 'DENTISTA') {
            $input['dentista_id'] = $this->auth->id;
        }
        Atendimento::update($id, $input);
        echo json_encode(['success' => true]);
    }

    public function updateStatus(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $atendimento = Atendimento::findById($id);
        if (!$atendimento || !$this->canAccessAtendimento($atendimento)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Atendimento não encontrado.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $status = $input['status'] ?? '';
        if (!in_array($status, ['AGUARDANDO', 'EM_ATENDIMENTO', 'FINALIZADO', 'CANCELADO'], true)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Status inválido.']);
            return;
        }
        Atendimento::updateStatus($id, $status);
        echo json_encode(['success' => true]);
    }

    public function finalizar(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canEdit()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Sem permissão.']);
            return;
        }
        $atendimento = Atendimento::findById($id);
        if (!$atendimento || !$this->canAccessAtendimento($atendimento)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Atendimento não encontrado.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        Atendimento::finalizar($id, $input);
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
        $atendimento = Atendimento::findById($id);
        if (!$atendimento || !$this->canAccessAtendimento($atendimento)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Atendimento não encontrado.']);
            return;
        }
        Atendimento::delete($id);
        echo json_encode(['success' => true]);
    }

    public function agenda(): void
    {
        header('Content-Type: application/json');
        $mes = isset($_GET['mes']) ? (int) $_GET['mes'] : (int) date('n');
        $ano = isset($_GET['ano']) ? (int) $_GET['ano'] : (int) date('Y');
        $dentistaId = isset($_GET['dentista_id']) ? (int) $_GET['dentista_id'] : null;
        $items = Atendimento::listAgenda($this->auth, $dentistaId, $mes, $ano);
        echo json_encode(['success' => true, 'data' => $items]);
    }
}
