<?php

class Atendimento
{
    private const PER_PAGE = 20;

    public static function list(object $auth, ?string $status = null, ?int $dentistaId = null, ?string $data = null, int $page = 1): array
    {
        $pdo = Database::getConnection();
        $offset = ($page - 1) * self::PER_PAGE;
        $where = ['1=1'];
        $params = [];

        if ($auth->cargo === 'DENTISTA') {
            $where[] = 'a.dentista_id = :dentista_id';
            $params[':dentista_id'] = $auth->id;
        } elseif ($dentistaId !== null && $dentistaId > 0) {
            $where[] = 'a.dentista_id = :dentista_id';
            $params[':dentista_id'] = $dentistaId;
        }

        if ($status !== null && $status !== '') {
            $where[] = 'a.status_atendimento = :status';
            $params[':status'] = $status;
        }
        if ($data !== null && $data !== '') {
            $where[] = 'DATE(a.data_hora_inicio) = :data';
            $params[':data'] = $data;
        }

        $whereSql = implode(' AND ', $where);
        $sqlCount = "SELECT COUNT(*) FROM atendimentos a WHERE $whereSql";
        $stmt = $pdo->prepare($sqlCount);
        $stmt->execute($params);
        $total = (int) $stmt->fetchColumn();

        $sql = "SELECT a.*, p.nome AS paciente_nome, u.nome AS dentista_nome
                FROM atendimentos a
                JOIN pacientes p ON p.id = a.paciente_id
                JOIN usuarios u ON u.id = a.dentista_id
                WHERE $whereSql
                ORDER BY a.data_hora_inicio DESC
                LIMIT " . self::PER_PAGE . " OFFSET " . (int) $offset;
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll(PDO::FETCH_OBJ);
        return ['items' => $items, 'total' => $total, 'per_page' => self::PER_PAGE];
    }

    /** Agenda: atendimentos agendados no mês/ano, por dentista */
    public static function listAgenda(object $auth, ?int $dentistaId, int $mes, int $ano): array
    {
        $pdo = Database::getConnection();
        $where = ['a.is_agendado = 1'];
        $params = [':mes' => $mes, ':ano' => $ano];
        if ($auth->cargo === 'DENTISTA') {
            $where[] = 'a.dentista_id = :dentista_id';
            $params[':dentista_id'] = $auth->id;
        } elseif ($dentistaId !== null && $dentistaId > 0) {
            $where[] = 'a.dentista_id = :dentista_id';
            $params[':dentista_id'] = $dentistaId;
        }
        $whereSql = implode(' AND ', $where);
        $sql = "SELECT a.*, p.nome AS paciente_nome, u.nome AS dentista_nome
                FROM atendimentos a
                JOIN pacientes p ON p.id = a.paciente_id
                JOIN usuarios u ON u.id = a.dentista_id
                WHERE $whereSql AND MONTH(a.data_hora_inicio) = :mes AND YEAR(a.data_hora_inicio) = :ano
                ORDER BY a.data_hora_inicio ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function findById(int $id): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT a.*, p.nome AS paciente_nome, p.telefone AS paciente_telefone, u.nome AS dentista_nome
                FROM atendimentos a
                JOIN pacientes p ON p.id = a.paciente_id
                JOIN usuarios u ON u.id = a.dentista_id
                WHERE a.id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): int
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("INSERT INTO atendimentos (
            paciente_id, dentista_id, data_hora_inicio, tipo_atendimento, status_atendimento,
            is_agendado, data_hora_agendamento, motivo_consulta
        ) VALUES (
            :paciente_id, :dentista_id, :data_hora_inicio, :tipo_atendimento, :status_atendimento,
            :is_agendado, :data_hora_agendamento, :motivo_consulta
        )");
        $stmt->execute(self::bindParams($data));
        return (int) $pdo->lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE atendimentos SET
            paciente_id = :paciente_id, dentista_id = :dentista_id, data_hora_inicio = :data_hora_inicio,
            tipo_atendimento = :tipo_atendimento, motivo_consulta = :motivo_consulta
            WHERE id = :id");
        $params = self::bindParams($data);
        $params[':id'] = $id;
        return $stmt->execute($params);
    }

    public static function updateStatus(int $id, string $status): bool
    {
        $pdo = Database::getConnection();
        $valid = ['AGUARDANDO', 'EM_ATENDIMENTO', 'FINALIZADO', 'CANCELADO'];
        if (!in_array($status, $valid, true)) {
            return false;
        }
        if ($status === 'EM_ATENDIMENTO') {
            $stmt = $pdo->prepare('UPDATE atendimentos SET status_atendimento = :status, data_hora_inicio = COALESCE(data_hora_inicio, NOW()) WHERE id = :id');
        } else {
            $stmt = $pdo->prepare('UPDATE atendimentos SET status_atendimento = :status WHERE id = :id');
        }
        $stmt->execute([':status' => $status, ':id' => $id]);
        if ($status === 'FINALIZADO') {
            $stmt = $pdo->prepare('UPDATE atendimentos SET data_hora_fim = NOW(), duracao_minutos = TIMESTAMPDIFF(MINUTE, data_hora_inicio, NOW()) WHERE id = :id');
            $stmt->execute([':id' => $id]);
        }
        return true;
    }

    public static function finalizar(int $id, array $data): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE atendimentos SET
            status_atendimento = 'FINALIZADO', data_hora_fim = NOW(),
            duracao_minutos = TIMESTAMPDIFF(MINUTE, data_hora_inicio, NOW()),
            diagnostico = :diagnostico, prescricao = :prescricao,
            observacoes_finais = :observacoes_finais, data_retorno_sugerida = :data_retorno_sugerida
            WHERE id = :id");
        return $stmt->execute([
            ':diagnostico' => $data['diagnostico'] ?? null,
            ':prescricao' => $data['prescricao'] ?? null,
            ':observacoes_finais' => $data['observacoes_finais'] ?? null,
            ':data_retorno_sugerida' => !empty($data['data_retorno_sugerida']) ? $data['data_retorno_sugerida'] : null,
            ':id' => $id,
        ]);
    }

    public static function delete(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('DELETE FROM atendimentos WHERE id = :id');
        return $stmt->execute([':id' => $id]);
    }

    private static function bindParams(array $data): array
    {
        $inicio = $data['data_hora_inicio'] ?? $data['data_hora_agendamento'] ?? null;
        if ($inicio && strlen($inicio) === 10) {
            $inicio = $inicio . ' 08:00:00';
        }
        return [
            ':paciente_id' => (int) ($data['paciente_id'] ?? 0),
            ':dentista_id' => (int) ($data['dentista_id'] ?? 0),
            ':data_hora_inicio' => $inicio,
            ':tipo_atendimento' => $data['tipo_atendimento'] ?? 'CONSULTA',
            ':status_atendimento' => $data['status_atendimento'] ?? 'AGUARDANDO',
            ':is_agendado' => !empty($data['is_agendado']) ? 1 : 0,
            ':data_hora_agendamento' => $data['data_hora_agendamento'] ?? $inicio,
            ':motivo_consulta' => $data['motivo_consulta'] ?? null,
        ];
    }
}
