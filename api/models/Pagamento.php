<?php

class Pagamento
{
    private const PER_PAGE = 20;

    public static function list(object $auth, ?int $pacienteId = null, ?string $inicio = null, ?string $fim = null, ?string $metodo = null, ?string $parcelado = null, int $page = 1): array
    {
        $pdo = Database::getConnection();
        $offset = ($page - 1) * self::PER_PAGE;
        $where = ['1=1'];
        $params = [];
        if ($auth->cargo === 'DENTISTA') {
            $where[] = 'p.dentista_id = :dentista_id';
            $params[':dentista_id'] = $auth->id;
        }
        if ($pacienteId !== null && $pacienteId > 0) {
            $where[] = 'p.paciente_id = :paciente_id';
            $params[':paciente_id'] = $pacienteId;
        }
        if ($inicio) {
            $where[] = 'DATE(p.data_lancamento) >= :inicio';
            $params[':inicio'] = $inicio;
        }
        if ($fim) {
            $where[] = 'DATE(p.data_lancamento) <= :fim';
            $params[':fim'] = $fim;
        }
        if ($metodo) {
            $where[] = 'p.metodo_pagamento = :metodo';
            $params[':metodo'] = $metodo;
        }
        if ($parcelado === '1') {
            $where[] = 'p.parcelado = 1';
        } elseif ($parcelado === '0') {
            $where[] = 'p.parcelado = 0';
        }
        $whereSql = implode(' AND ', $where);
        $sqlCount = "SELECT COUNT(*) FROM pagamentos p WHERE $whereSql";
        $stmt = $pdo->prepare($sqlCount);
        $stmt->execute($params);
        $total = (int) $stmt->fetchColumn();
        $sql = "SELECT p.*, pac.nome AS paciente_nome FROM pagamentos p JOIN pacientes pac ON pac.id = p.paciente_id WHERE $whereSql ORDER BY p.data_lancamento DESC LIMIT " . self::PER_PAGE . " OFFSET " . (int) $offset;
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll(PDO::FETCH_OBJ);
        return ['items' => $items, 'total' => $total, 'per_page' => self::PER_PAGE];
    }

    public static function findById(int $id, object $auth): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT p.*, pac.nome AS paciente_nome FROM pagamentos p JOIN pacientes pac ON pac.id = p.paciente_id WHERE p.id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        if (!$row) return null;
        if ($auth->cargo === 'DENTISTA' && (int) $row->dentista_id !== (int) $auth->id) return null;
        $stmt = $pdo->prepare('SELECT * FROM parcelas WHERE pagamento_id = :id ORDER BY numero_parcela');
        $stmt->execute([':id' => $id]);
        $row->parcelas = $stmt->fetchAll(PDO::FETCH_OBJ);
        return $row;
    }

    public static function create(object $auth, array $data): int
    {
        $pdo = Database::getConnection();
        $dentistaId = $auth->cargo === 'DENTISTA' ? $auth->id : (int) ($data['dentista_id'] ?? 0);
        $valorTotal = (float) ($data['valor_total'] ?? 0);
        $parcelado = !empty($data['parcelado']);
        $numeroParcelas = $parcelado ? max(1, (int) ($data['numero_parcelas'] ?? 1)) : 1;
        $dataLancamento = $data['data_lancamento'] ?? date('Y-m-d H:i:s');
        $stmt = $pdo->prepare("INSERT INTO pagamentos (paciente_id, dentista_id, atendimento_id, valor_total, metodo_pagamento, parcelado, numero_parcelas, data_lancamento, observacoes) VALUES (:paciente_id, :dentista_id, :atendimento_id, :valor_total, :metodo, :parcelado, :numero_parcelas, :data_lancamento, :observacoes)");
        $stmt->execute([
            ':paciente_id' => (int) ($data['paciente_id'] ?? 0),
            ':dentista_id' => $dentistaId,
            ':atendimento_id' => !empty($data['atendimento_id']) ? (int) $data['atendimento_id'] : null,
            ':valor_total' => $valorTotal,
            ':metodo' => $data['metodo_pagamento'] ?? 'DINHEIRO',
            ':parcelado' => $parcelado ? 1 : 0,
            ':numero_parcelas' => $numeroParcelas,
            ':data_lancamento' => $dataLancamento,
            ':observacoes' => $data['observacoes'] ?? null,
        ]);
        $pagamentoId = (int) $pdo->lastInsertId();
        $valorParcela = $parcelado ? round($valorTotal / $numeroParcelas, 2) : $valorTotal;
        $base = new DateTime($dataLancamento);
        for ($i = 1; $i <= $numeroParcelas; $i++) {
            $venc = clone $base;
            $venc->modify("+{$i} month");
            $pdo->prepare('INSERT INTO parcelas (pagamento_id, numero_parcela, valor, data_vencimento, status) VALUES (?, ?, ?, ?, ?)')->execute([$pagamentoId, $i, $valorParcela, $venc->format('Y-m-d'), 'PENDENTE']);
        }
        return $pagamentoId;
    }

    public static function update(int $id, object $auth, array $data): bool
    {
        $pdo = Database::getConnection();
        $row = self::findById($id, $auth);
        if (!$row) return false;
        $stmt = $pdo->prepare("UPDATE pagamentos SET metodo_pagamento = :metodo, observacoes = :observacoes WHERE id = :id");
        return $stmt->execute([
            ':metodo' => $data['metodo_pagamento'] ?? $row->metodo_pagamento,
            ':observacoes' => $data['observacoes'] ?? $row->observacoes,
            ':id' => $id,
        ]);
    }

    public static function delete(int $id, object $auth): bool
    {
        $row = self::findById($id, $auth);
        if (!$row) return false;
        $pdo = Database::getConnection();
        $pdo->prepare('DELETE FROM parcelas WHERE pagamento_id = ?')->execute([$id]);
        $pdo->prepare('DELETE FROM pagamentos WHERE id = ?')->execute([$id]);
        return true;
    }
}
