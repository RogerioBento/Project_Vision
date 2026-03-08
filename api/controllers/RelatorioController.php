<?php

require_once __DIR__ . '/../models/Database.php';
require_once __DIR__ . '/../models/Pagamento.php';

class RelatorioController
{
    private object $auth;

    public function __construct(object $auth)
    {
        $this->auth = $auth;
    }

    private function dentistaId(): ?int
    {
        return $this->auth->cargo === 'DENTISTA' ? $this->auth->id : null;
    }

    public function dashboard(): void
    {
        header('Content-Type: application/json');
        $periodo = $_GET['periodo'] ?? 'mes';
        $inicio = $_GET['inicio'] ?? null;
        $fim = $_GET['fim'] ?? null;
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $wherePag = $dentistaId !== null ? 'WHERE dentista_id = :did' : 'WHERE 1=1';
        $whereParam = $dentistaId !== null ? 'AND pg.dentista_id = :did' : '';

        $hoje = date('Y-m-d');
        if ($periodo === 'hoje') {
            $inicio = $fim = $hoje;
        } elseif ($periodo === 'mes') {
            $inicio = date('Y-m-01');
            $fim = date('Y-m-t');
        } elseif ($periodo === 'ano') {
            $inicio = date('Y-01-01');
            $fim = date('Y-12-31');
        } elseif ($inicio && $fim) {
            // custom
        } else {
            $inicio = date('Y-m-01');
            $fim = date('Y-m-t');
        }

        $params = [':inicio' => $inicio, ':fim' => $fim];
        if ($dentistaId !== null) $params[':did'] = $dentistaId;

        $totalGeral = $pdo->prepare("SELECT COALESCE(SUM(valor_total), 0) FROM pagamentos $wherePag AND DATE(data_lancamento) BETWEEN :inicio AND :fim");
        $totalGeral->execute($params);
        $totalGeral = (float) $totalGeral->fetchColumn();

        $recebido = $pdo->prepare("SELECT COALESCE(SUM(p.valor), 0) FROM parcelas p JOIN pagamentos pg ON pg.id = p.pagamento_id WHERE p.status = 'PAGO' AND p.data_pagamento IS NOT NULL AND DATE(p.data_pagamento) BETWEEN :inicio AND :fim $whereParam");
        $recebido->execute($params);
        $recebido = (float) $recebido->fetchColumn();

        $pendente = $pdo->prepare("SELECT COALESCE(SUM(p.valor), 0) FROM parcelas p JOIN pagamentos pg ON pg.id = p.pagamento_id WHERE p.status IN ('PENDENTE', 'ATRASADO') $whereParam");
        $pendente->execute($dentistaId !== null ? [':did' => $dentistaId] : []);
        $pendente = (float) $pendente->fetchColumn();

        $ticket = $pdo->prepare("SELECT COUNT(DISTINCT paciente_id), COALESCE(SUM(valor_total), 0) FROM pagamentos $wherePag AND DATE(data_lancamento) BETWEEN :inicio AND :fim");
        $ticket->execute($params);
        $row = $ticket->fetch(PDO::FETCH_NUM);
        $ticketMedio = ($row[0] > 0 && $row[1]) ? round((float) $row[1] / (int) $row[0], 2) : 0;

        echo json_encode([
            'success' => true,
            'data' => [
                'total_geral' => $totalGeral,
                'recebido' => $recebido,
                'pendente' => $pendente,
                'ticket_medio' => $ticketMedio,
                'inicio' => $inicio,
                'fim' => $fim,
            ],
        ]);
    }

    public function comparativo(): void
    {
        header('Content-Type: application/json');
        $ano = (int) ($_GET['ano'] ?? date('Y'));
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $wherePag = $dentistaId !== null ? 'AND pg.dentista_id = :did' : '';
        $params = [':ano' => $ano];
        if ($dentistaId !== null) $params[':did'] = $dentistaId;

        $sql = "SELECT MONTH(p.data_pagamento) AS mes, COALESCE(SUM(p.valor), 0) AS recebido
                FROM parcelas p
                JOIN pagamentos pg ON pg.id = p.pagamento_id
                WHERE p.status = 'PAGO' AND p.data_pagamento IS NOT NULL AND YEAR(p.data_pagamento) = :ano $wherePag
                GROUP BY MONTH(p.data_pagamento) ORDER BY mes";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $porMes = $stmt->fetchAll(PDO::FETCH_OBJ);

        $evolucao = array_fill(1, 12, 0.0);
        foreach ($porMes as $r) {
            $evolucao[(int) $r->mes] = (float) $r->recebido;
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'ano' => $ano,
                'evolucao_mensal' => array_values($evolucao),
            ],
        ]);
    }

    public function csvPagamentos(): void
    {
        $inicio = $_GET['inicio'] ?? date('Y-m-01');
        $fim = $_GET['fim'] ?? date('Y-m-t');
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $where = $dentistaId !== null ? 'AND p.dentista_id = :did' : '';
        $params = [':inicio' => $inicio, ':fim' => $fim];
        if ($dentistaId !== null) $params[':did'] = $dentistaId;

        $stmt = $pdo->prepare("SELECT p.id, p.data_lancamento, p.valor_total, p.metodo_pagamento, p.parcelado, p.numero_parcelas, pac.nome AS paciente_nome
            FROM pagamentos p
            JOIN pacientes pac ON pac.id = p.paciente_id
            WHERE DATE(p.data_lancamento) BETWEEN :inicio AND :fim $where ORDER BY p.data_lancamento");
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="pagamentos_' . $inicio . '_' . $fim . '.csv"');
        $out = fopen('php://output', 'w');
        fprintf($out, "\xEF\xBB\xBF");
        fputcsv($out, ['ID', 'Data', 'Valor', 'Método', 'Parcelado', 'Parcelas', 'Paciente'], ';');
        foreach ($rows as $r) {
            fputcsv($out, [$r['id'], $r['data_lancamento'], $r['valor_total'], $r['metodo_pagamento'], $r['parcelado'] ? 'Sim' : 'Não', $r['numero_parcelas'] ?? '', $r['paciente_nome']], ';');
        }
        fclose($out);
    }

    public function csvParcelasPendentes(): void
    {
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $where = $dentistaId !== null ? 'AND pg.dentista_id = :did' : '';
        $params = $dentistaId !== null ? [':did' => $dentistaId] : [];

        $stmt = $pdo->prepare("SELECT par.id, par.numero_parcela, par.valor, par.data_vencimento, par.status, pac.nome AS paciente_nome, pg.data_lancamento
            FROM parcelas par
            JOIN pagamentos pg ON pg.id = par.pagamento_id
            JOIN pacientes pac ON pac.id = pg.paciente_id
            WHERE par.status IN ('PENDENTE', 'ATRASADO') $where ORDER BY par.data_vencimento");
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="parcelas_pendentes.csv"');
        $out = fopen('php://output', 'w');
        fprintf($out, "\xEF\xBB\xBF");
        fputcsv($out, ['ID', 'Parcela', 'Valor', 'Vencimento', 'Status', 'Paciente', 'Lançamento'], ';');
        foreach ($rows as $r) {
            fputcsv($out, [$r['id'], $r['numero_parcela'], $r['valor'], $r['data_vencimento'], $r['status'], $r['paciente_nome'], $r['data_lancamento']], ';');
        }
        fclose($out);
    }

    public function csvInadimplencia(): void
    {
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $where = $dentistaId !== null ? 'AND pg.dentista_id = :did' : '';
        $params = $dentistaId !== null ? [':did' => $dentistaId] : [];

        $stmt = $pdo->prepare("SELECT par.id, par.numero_parcela, par.valor, par.data_vencimento, par.status, pac.nome AS paciente_nome, pac.telefone, pac.email
            FROM parcelas par
            JOIN pagamentos pg ON pg.id = par.pagamento_id
            JOIN pacientes pac ON pac.id = pg.paciente_id
            WHERE par.status = 'ATRASADO' $where ORDER BY par.data_vencimento");
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="inadimplencia.csv"');
        $out = fopen('php://output', 'w');
        fprintf($out, "\xEF\xBB\xBF");
        fputcsv($out, ['ID', 'Parcela', 'Valor', 'Vencimento', 'Paciente', 'Telefone', 'Email'], ';');
        foreach ($rows as $r) {
            fputcsv($out, [$r['id'], $r['numero_parcela'], $r['valor'], $r['data_vencimento'], $r['paciente_nome'], $r['telefone'] ?? '', $r['email'] ?? ''], ';');
        }
        fclose($out);
    }

    public function csvFluxoCaixa(): void
    {
        $inicio = $_GET['inicio'] ?? date('Y-m-01');
        $fim = $_GET['fim'] ?? date('Y-m-t');
        $pdo = Database::getConnection();
        $dentistaId = $this->dentistaId();
        $where = $dentistaId !== null ? 'AND pg.dentista_id = :did' : '';
        $params = [':inicio' => $inicio, ':fim' => $fim];
        if ($dentistaId !== null) $params[':did'] = $dentistaId;

        $stmt = $pdo->prepare("SELECT DATE(p.data_pagamento) AS data, SUM(p.valor) AS entrada
            FROM parcelas p
            JOIN pagamentos pg ON pg.id = p.pagamento_id
            WHERE p.status = 'PAGO' AND p.data_pagamento IS NOT NULL AND DATE(p.data_pagamento) BETWEEN :inicio AND :fim $where
            GROUP BY DATE(p.data_pagamento) ORDER BY data");
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="fluxo_caixa_' . $inicio . '_' . $fim . '.csv"');
        $out = fopen('php://output', 'w');
        fprintf($out, "\xEF\xBB\xBF");
        fputcsv($out, ['Data', 'Entrada'], ';');
        foreach ($rows as $r) {
            fputcsv($out, [$r['data'], $r['entrada']], ';');
        }
        fclose($out);
    }
}
