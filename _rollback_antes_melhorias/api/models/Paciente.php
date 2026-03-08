<?php

class Paciente
{
    private const PER_PAGE = 20;

    public static function list(string $search = '', int $page = 1): array
    {
        $pdo = Database::getConnection();
        $offset = ($page - 1) * self::PER_PAGE;
        $where = '';
        $params = [];
        if ($search !== '') {
            $term = '%' . trim($search) . '%';
            $cpfDigits = preg_replace('/\D/', '', $search);
            if ($cpfDigits !== '') {
                $where = 'WHERE (nome LIKE :search OR cpf = :cpf)';
                $params[':search'] = $term;
                $params[':cpf'] = $cpfDigits;
            } else {
                $where = 'WHERE nome LIKE :search';
                $params[':search'] = $term;
            }
        }
        $sqlCount = "SELECT COUNT(*) FROM pacientes $where";
        $stmt = $pdo->prepare($sqlCount);
        $stmt->execute($params);
        $total = (int) $stmt->fetchColumn();

        $sql = "SELECT p.id, p.nome, p.data_nascimento, p.cpf, p.telefone, p.email,
                TIMESTAMPDIFF(YEAR, p.data_nascimento, CURDATE()) AS idade
                FROM pacientes p $where
                ORDER BY p.nome ASC
                LIMIT " . self::PER_PAGE . " OFFSET " . (int) $offset;
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = $stmt->fetchAll(PDO::FETCH_OBJ);
        return ['items' => $items, 'total' => $total, 'per_page' => self::PER_PAGE];
    }

    public static function findById(int $id): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT p.*,
                TIMESTAMPDIFF(YEAR, p.data_nascimento, CURDATE()) AS idade,
                u.nome AS dentista_responsavel_nome
                FROM pacientes p
                LEFT JOIN usuarios u ON u.id = p.dentista_responsavel_id
                WHERE p.id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): int
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("INSERT INTO pacientes (
            nome, data_nascimento, cpf, telefone, email, endereco, observacoes,
            declara_ir, cpf_pagante, nome_pagante, dentista_responsavel_id, pai_id, mae_id, conjuge_id
        ) VALUES (
            :nome, :data_nascimento, :cpf, :telefone, :email, :endereco, :observacoes,
            :declara_ir, :cpf_pagante, :nome_pagante, :dentista_responsavel_id, :pai_id, :mae_id, :conjuge_id
        )");
        $stmt->execute(self::bindParams($data));
        return (int) $pdo->lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("UPDATE pacientes SET
            nome = :nome, data_nascimento = :data_nascimento, cpf = :cpf, telefone = :telefone,
            email = :email, endereco = :endereco, observacoes = :observacoes,
            declara_ir = :declara_ir, cpf_pagante = :cpf_pagante, nome_pagante = :nome_pagante,
            dentista_responsavel_id = :dentista_responsavel_id, pai_id = :pai_id, mae_id = :mae_id, conjuge_id = :conjuge_id
            WHERE id = :id");
        $params = self::bindParams($data);
        $params[':id'] = $id;
        return $stmt->execute($params);
    }

    public static function delete(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('DELETE FROM pacientes WHERE id = :id');
        return $stmt->execute([':id' => $id]);
    }

    private static function bindParams(array $data): array
    {
        $cpf = isset($data['cpf']) ? preg_replace('/\D/', '', $data['cpf']) : null;
        $cpfPagante = isset($data['cpf_pagante']) ? preg_replace('/\D/', '', $data['cpf_pagante']) : null;
        return [
            ':nome' => $data['nome'] ?? '',
            ':data_nascimento' => $data['data_nascimento'] ?? null,
            ':cpf' => $cpf ?: null,
            ':telefone' => isset($data['telefone']) ? preg_replace('/\D/', '', substr($data['telefone'], 0, 15)) : null,
            ':email' => $data['email'] ?? null,
            ':endereco' => $data['endereco'] ?? null,
            ':observacoes' => $data['observacoes'] ?? null,
            ':declara_ir' => !empty($data['declara_ir']) ? 1 : 0,
            ':cpf_pagante' => $cpfPagante ?: null,
            ':nome_pagante' => $data['nome_pagante'] ?? null,
            ':dentista_responsavel_id' => !empty($data['dentista_responsavel_id']) ? (int) $data['dentista_responsavel_id'] : null,
            ':pai_id' => !empty($data['pai_id']) ? (int) $data['pai_id'] : null,
            ':mae_id' => !empty($data['mae_id']) ? (int) $data['mae_id'] : null,
            ':conjuge_id' => !empty($data['conjuge_id']) ? (int) $data['conjuge_id'] : null,
        ];
    }

    public static function listForSelect(): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->query('SELECT id, nome FROM pacientes ORDER BY nome ASC');
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function getOdontograma(int $pacienteId): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT * FROM odontogramas WHERE paciente_id = :id ORDER BY dente, face');
        $stmt->execute([':id' => $pacienteId]);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function getPagamentos(int $pacienteId): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT * FROM pagamentos WHERE paciente_id = :id ORDER BY data_lancamento DESC');
        $stmt->execute([':id' => $pacienteId]);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function getAtendimentos(int $pacienteId): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT a.*, u.nome AS dentista_nome FROM atendimentos a LEFT JOIN usuarios u ON u.id = a.dentista_id WHERE a.paciente_id = :id ORDER BY a.data_hora_inicio DESC');
        $stmt->execute([':id' => $pacienteId]);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }
}
