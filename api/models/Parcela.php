<?php

class Parcela
{
    public static function list(?int $pagamentoId = null, ?string $status = null): array
    {
        $pdo = Database::getConnection();
        $where = ['1=1'];
        $params = [];
        if ($pagamentoId !== null) {
            $where[] = 'pagamento_id = :pid';
            $params[':pid'] = $pagamentoId;
        }
        if ($status !== null && $status !== '') {
            $where[] = 'status = :status';
            $params[':status'] = $status;
        }
        $whereSql = implode(' AND ', $where);
        $stmt = $pdo->prepare("SELECT * FROM parcelas WHERE $whereSql ORDER BY data_vencimento, numero_parcela");
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function findById(int $id): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT * FROM parcelas WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public static function pagar(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('UPDATE parcelas SET status = ?, data_pagamento = NOW() WHERE id = ?');
        return $stmt->execute(['PAGO', $id]);
    }

    public static function estornar(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('UPDATE parcelas SET status = ?, data_pagamento = NULL WHERE id = ?');
        return $stmt->execute(['PENDENTE', $id]);
    }
}
