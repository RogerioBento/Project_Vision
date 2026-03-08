/**
 * Gera o arquivo SQL com hashes bcrypt para corrigir a senha da dentista
 * e inserir Vera, Carla e Dr. Adriano. Execute: node scripts/gerar-sql-usuarios.cjs
 */
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const hash = (senha) => bcrypt.hashSync(senha, 10);

const hash_dentist123 = hash('dentist123').replace(/^\$2b\$/, '$2y$');
const hash_recep123 = hash('recep123').replace(/^\$2b\$/, '$2y$');
const hash_adriano123 = hash('adriano123').replace(/^\$2b\$/, '$2y$');

const sql = `-- ==========================================
-- OdontoVision: corrigir senha e cadastrar usuários
-- Gerado em ${new Date().toISOString().slice(0, 10)}
-- Execute este SQL no phpMyAdmin (banco do OdontoVision)
-- ==========================================

-- Corrigir senha Dra. Bianca (dentist123)
UPDATE usuarios SET senha = '${hash_dentist123}' WHERE email = 'dentistabianca@consultorio.com';

-- Vera (Recepcionista) - senha: recep123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Vera', 'vera@consultorio.com', '${hash_recep123}', 'RECEPCIONISTA', TRUE);

-- Carla (Recepcionista) - senha: recep123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Carla', 'carla@consultorio.com', '${hash_recep123}', 'RECEPCIONISTA', TRUE);

-- Dr. Adriano (Dentista) - senha: adriano123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Dr. Adriano', 'adriano@consultorio.com', '${hash_adriano123}', 'DENTISTA', TRUE);
`;

const outPath = path.join(__dirname, 'usuarios_odontovision.sql');
fs.writeFileSync(outPath, sql, 'utf8');
console.log('Arquivo gerado:', outPath);
console.log('\n--- Conteúdo (copie e execute no phpMyAdmin) ---\n');
console.log(sql);
