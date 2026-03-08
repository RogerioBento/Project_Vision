<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Parcela.php';
require_once __DIR__ . '/../models/Pagamento.php';

class ParcelaController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    private function canAccessParcela(int $parcelaId): bool
    {
        $parcela = Parcela::findById($parcelaId);
        if (!$parcela) return false;
        $pag = Pagamento::findById($parcela->pagamento_id, $this->auth);
        return $pag !== null;
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        $pagamentoId = isset($_GET['pagamento_id']) ? (int) $_GET['pagamento_id'] : null;
        $status = isset($_GET['status']) ? trim($_GET['status']) : null;
        $items = Parcela::list($pagamentoId, $status);
        echo json_encode(['success' => true, 'data' => $items]);
    }

    public function pagar(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canAccessParcela($id)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Parcela não encontrada.']);
            return;
        }
        Parcela::pagar($id);
        echo json_encode(['success' => true]);
    }

    public function estornar(int $id): void
    {
        header('Content-Type: application/json');
        if (!$this->canAccessParcela($id)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Parcela não encontrada.']);
            return;
        }
        Parcela::estornar($id);
        echo json_encode(['success' => true]);
    }
}
