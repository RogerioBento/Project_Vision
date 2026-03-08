-- ==========================================
-- OdontoVision: corrigir senha e cadastrar usuários
-- Gerado em 2026-03-01
-- Execute este SQL no phpMyAdmin (banco do OdontoVision)
-- ==========================================

-- Corrigir senha Dra. Bianca (dentist123)
UPDATE usuarios SET senha = '$2y$10$0C3KOG1pQB.bHJ85v8iwzuEvAKG5HAZch1maX.Ytwqz/hexedzorW' WHERE email = 'dentistabianca@consultorio.com';

-- Vera (Recepcionista) - senha: recep123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Vera', 'vera@consultorio.com', '$2y$10$ZM4HbA/Vy.9UQqWj38pL4eOBuCxu1sf40q/gMbGDzrTdgRQjT0UVS', 'RECEPCIONISTA', TRUE);

-- Carla (Recepcionista) - senha: recep123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Carla', 'carla@consultorio.com', '$2y$10$ZM4HbA/Vy.9UQqWj38pL4eOBuCxu1sf40q/gMbGDzrTdgRQjT0UVS', 'RECEPCIONISTA', TRUE);

-- Dr. Adriano (Dentista) - senha: adriano123
INSERT INTO usuarios (nome, email, senha, cargo, ativo)
VALUES ('Dr. Adriano', 'adriano@consultorio.com', '$2y$10$QdmEKqFTpaXZZPEDeHNoDupgoqLkRgo/ErbagBtXFPB7hkBFpbikC', 'DENTISTA', TRUE);
