<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Pagamento.php';
require_once __DIR__ . '/../models/Parcela.php';

class InadimplenteController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    public function list(): void
    {
        header('Content-Type: application/json');
        $pdo = Database::getConnection();
        if ($this->auth->cargo === 'DENTISTA') {
            $dentistaId = $this->auth->id;
            $pdo->prepare("UPDATE parcelas SET status = 'ATRASADO' WHERE status = 'PENDENTE' AND data_vencimento < CURDATE() AND pagamento_id IN (SELECT id FROM pagamentos WHERE dentista_id = ?)")->execute([$dentistaId]);
        } else {
            $pdo->exec("UPDATE parcelas SET status = 'ATRASADO' WHERE status = 'PENDENTE' AND data_vencimento < CURDATE()");
        }
        $where = "p.status = 'ATRASADO'";
        $params = [];
        if ($this->auth->cargo === 'DENTISTA') {
            $where .= " AND pg.dentista_id = :dentista_id";
            $params[':dentista_id'] = $this->auth->id;
        }
        $search = isset($_GET['search']) ? trim($_GET['search']) : '';
        if ($search !== '') {
            $where .= " AND (pac.nome LIKE :search";
            $params[':search'] = '%' . $search . '%';
            $cpfDigits = preg_replace('/\D/', '', $search);
            if ($cpfDigits !== '') {
                $where .= " OR pac.cpf = :cpf";
                $params[':cpf'] = $cpfDigits;
            }
            $where .= ")";
        }
        $sql = "SELECT p.id, p.pagamento_id, p.numero_parcela, p.valor, p.data_vencimento, p.status, pac.id AS paciente_id, pac.nome AS paciente_nome, pac.telefone, pac.cpf,
                DATEDIFF(CURDATE(), p.data_vencimento) AS dias_atraso
                FROM parcelas p
                JOIN pagamentos pg ON pg.id = p.pagamento_id
                JOIN pacientes pac ON pac.id = pg.paciente_id
                WHERE $where
                ORDER BY p.data_vencimento ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll(PDO::FETCH_OBJ);
        $totalInadimplentes = count($items);
        $totalValor = array_sum(array_column($items, 'valor'));
        echo json_encode([
            'success' => true,
            'data' => [
                'items' => $items,
                'total_inadimplentes' => $totalInadimplentes,
                'total_valor_atraso' => round($totalValor, 2),
            ],
        ]);
    }
}
