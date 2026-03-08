<?php

require_once __DIR__ . '/../models/Database.php';

class Usuario
{
    public static function findByEmail(string $email): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT id, nome, email, senha, cargo, ativo FROM usuarios WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function findById(int $id): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT id, nome, email, cargo, ativo FROM usuarios WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function listAll(): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT id, nome, email, cargo, ativo FROM usuarios ORDER BY nome');
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function create(array $data): int
    {
        $pdo = Database::getConnection();
        $senha = password_hash($data['senha'] ?? '', PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO usuarios (nome, email, senha, cargo, ativo) VALUES (:nome, :email, :senha, :cargo, :ativo)');
        $stmt->execute([
            ':nome' => $data['nome'],
            ':email' => $data['email'],
            ':senha' => $senha,
            ':cargo' => $data['cargo'] ?? 'RECEPCIONISTA',
            ':ativo' => isset($data['ativo']) ? (int) (bool) $data['ativo'] : 1,
        ]);
        return (int) $pdo->lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $pdo = Database::getConnection();
        $fields = ['nome' => $data['nome'] ?? null, 'email' => $data['email'] ?? null, 'cargo' => $data['cargo'] ?? null];
        if (!empty($data['senha'])) {
            $fields['senha'] = password_hash($data['senha'], PASSWORD_DEFAULT);
        }
        $set = [];
        $params = [':id' => $id];
        foreach ($fields as $k => $v) {
            if ($v !== null) {
                $set[] = "$k = :$k";
                $params[":$k"] = $v;
            }
        }
        if (isset($data['ativo'])) {
            $set[] = 'ativo = :ativo';
            $params[':ativo'] = (int) (bool) $data['ativo'];
        }
        if (empty($set)) {
            return true;
        }
        $stmt = $pdo->prepare('UPDATE usuarios SET ' . implode(', ', $set) . ' WHERE id = :id');
        return $stmt->execute($params);
    }

    public static function delete(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('DELETE FROM usuarios WHERE id = :id');
        return $stmt->execute([':id' => $id]);
    }

    public static function toggleAtivo(int $id): bool
    {
        $pdo = Database::getConnection();
        $u = self::findById($id);
        if (!$u) return false;
        $novo = $u->ativo ? 0 : 1;
        $stmt = $pdo->prepare('UPDATE usuarios SET ativo = :ativo WHERE id = :id');
        return $stmt->execute([':ativo' => $novo, ':id' => $id]);
    }

    public static function listDentistas(): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT id, nome FROM usuarios WHERE cargo = ? AND ativo = 1 ORDER BY nome');
        $stmt->execute(['DENTISTA']);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }
}
