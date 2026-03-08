<?php

class Odontograma
{
    public static function getByPaciente(int $pacienteId): array
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT * FROM odontogramas WHERE paciente_id = :id ORDER BY dente, face');
        $stmt->execute([':id' => $pacienteId]);
        return $stmt->fetchAll(PDO::FETCH_OBJ);
    }

    public static function findById(int $id): ?object
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('SELECT * FROM odontogramas WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function create(array $data): int
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('INSERT INTO odontogramas (paciente_id, dente, face, procedimento, observacoes) VALUES (:paciente_id, :dente, :face, :procedimento, :observacoes)');
        $stmt->execute([
            ':paciente_id' => (int) ($data['paciente_id'] ?? 0),
            ':dente' => (int) ($data['dente'] ?? 0),
            ':face' => $data['face'] ?? null,
            ':procedimento' => $data['procedimento'] ?? null,
            ':observacoes' => $data['observacoes'] ?? null,
        ]);
        return (int) $pdo->lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('UPDATE odontogramas SET dente = :dente, face = :face, procedimento = :procedimento, observacoes = :observacoes WHERE id = :id');
        return $stmt->execute([
            ':dente' => (int) ($data['dente'] ?? 0),
            ':face' => $data['face'] ?? null,
            ':procedimento' => $data['procedimento'] ?? null,
            ':observacoes' => $data['observacoes'] ?? null,
            ':id' => $id,
        ]);
    }

    public static function delete(int $id): bool
    {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare('DELETE FROM odontogramas WHERE id = :id');
        return $stmt->execute([':id' => $id]);
    }
}
