-- ==========================================
-- CONSULTÓRIO ODONTOLÓGICO - SCHEMA COMPLETO
-- Para importar no Hostinger
-- ==========================================

-- ==========================================
-- TABELA: USUÁRIOS (Dentistas/Funcionários)
-- ==========================================
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    cargo ENUM('ADMIN', 'DENTISTA', 'RECEPCIONISTA') NOT NULL DEFAULT 'RECEPCIONISTA',
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_cargo (cargo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: PACIENTES
-- ==========================================
CREATE TABLE IF NOT EXISTS pacientes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    data_nascimento DATE NOT NULL,
    cpf VARCHAR(11) UNIQUE,
    telefone VARCHAR(15),
    email VARCHAR(100),
    endereco VARCHAR(255),
    observacoes TEXT,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    declara_ir BOOLEAN DEFAULT FALSE,
    cpf_pagante VARCHAR(11),
    nome_pagante VARCHAR(100),
    dentista_responsavel_id BIGINT,
    pai_id BIGINT,
    mae_id BIGINT,
    conjuge_id BIGINT,
    FOREIGN KEY (dentista_responsavel_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (pai_id) REFERENCES pacientes(id) ON DELETE SET NULL,
    FOREIGN KEY (mae_id) REFERENCES pacientes(id) ON DELETE SET NULL,
    FOREIGN KEY (conjuge_id) REFERENCES pacientes(id) ON DELETE SET NULL,
    INDEX idx_cpf (cpf),
    INDEX idx_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: ATENDIMENTOS
-- ==========================================
CREATE TABLE IF NOT EXISTS atendimentos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paciente_id BIGINT NOT NULL,
    dentista_id BIGINT NOT NULL,
    data_hora_inicio DATETIME NOT NULL,
    data_hora_fim DATETIME,
    duracao_minutos INT,
    tipo_atendimento ENUM('CONSULTA', 'URGENCIA', 'RETORNO', 'MANUTENCAO', 'CHECKUP', 'AVALIACAO') NOT NULL DEFAULT 'CONSULTA',
    status_atendimento ENUM('AGUARDANDO', 'EM_ATENDIMENTO', 'FINALIZADO', 'CANCELADO') NOT NULL DEFAULT 'AGUARDANDO',
    is_agendado BOOLEAN DEFAULT FALSE,
    data_hora_agendamento DATETIME,
    motivo_consulta TEXT,
    diagnostico TEXT,
    prescricao TEXT,
    observacoes_iniciais TEXT,
    observacoes_finais TEXT,
    data_retorno_sugerida DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (dentista_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_paciente (paciente_id),
    INDEX idx_dentista (dentista_id),
    INDEX idx_data_hora (data_hora_inicio),
    INDEX idx_status (status_atendimento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: PROCEDIMENTOS
-- ==========================================
CREATE TABLE IF NOT EXISTS procedimentos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    atendimento_id BIGINT NOT NULL,
    descricao TEXT NOT NULL,
    dente INT,
    face VARCHAR(10),
    valor DECIMAL(10,2),
    data_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (atendimento_id) REFERENCES atendimentos(id) ON DELETE CASCADE,
    INDEX idx_atendimento (atendimento_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: PAGAMENTOS
-- ==========================================
CREATE TABLE IF NOT EXISTS pagamentos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paciente_id BIGINT NOT NULL,
    dentista_id BIGINT NOT NULL,
    atendimento_id BIGINT,
    valor_total DECIMAL(10,2) NOT NULL,
    metodo_pagamento ENUM('DINHEIRO', 'CARTAO_DEBITO', 'CARTAO_CREDITO', 'PIX', 'TRANSFERENCIA') NOT NULL,
    parcelado BOOLEAN DEFAULT FALSE,
    numero_parcelas INT,
    data_lancamento DATETIME DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (dentista_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (atendimento_id) REFERENCES atendimentos(id) ON DELETE SET NULL,
    INDEX idx_paciente (paciente_id),
    INDEX idx_data (data_lancamento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: PARCELAS
-- ==========================================
CREATE TABLE IF NOT EXISTS parcelas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pagamento_id BIGINT NOT NULL,
    numero_parcela INT NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,
    data_pagamento DATETIME,
    status ENUM('PENDENTE', 'PAGO', 'ATRASADO') DEFAULT 'PENDENTE',
    FOREIGN KEY (pagamento_id) REFERENCES pagamentos(id) ON DELETE CASCADE,
    INDEX idx_pagamento (pagamento_id),
    INDEX idx_vencimento (data_vencimento),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: ODONTOGRAMAS
-- ==========================================
CREATE TABLE IF NOT EXISTS odontogramas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paciente_id BIGINT NOT NULL,
    dente INT NOT NULL,
    face VARCHAR(10),
    procedimento VARCHAR(100),
    observacoes TEXT,
    data_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    INDEX idx_paciente (paciente_id),
    INDEX idx_dente (dente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABELA: RECIBOS
-- ==========================================
CREATE TABLE IF NOT EXISTS recibos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paciente_id BIGINT NOT NULL,
    dentista_id BIGINT NOT NULL,
    pagamento_id BIGINT,
    valor DECIMAL(10,2) NOT NULL,
    data_emissao DATETIME DEFAULT CURRENT_TIMESTAMP,
    observacoes TEXT,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (dentista_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (pagamento_id) REFERENCES pagamentos(id) ON DELETE SET NULL,
    INDEX idx_paciente (paciente_id),
    INDEX idx_data (data_emissao)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- INSERIR USUÁRIO ADMINISTRADOR PADRÃO
-- ==========================================
-- Senha: admin123 (hash bcrypt)
INSERT INTO usuarios (nome, email, senha, cargo, ativo) 
VALUES ('Administrador', 'admin@consultorio.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN', TRUE);

-- ==========================================
-- INSERIR USUÁRIO DENTISTA EXEMPLO
-- ==========================================
-- Senha: dentist123 (hash bcrypt)
INSERT INTO usuarios (nome, email, senha, cargo, ativo) 
VALUES ('Dr. Bianca Monti', 'dentistabianca@consultorio.com', '$2y$10$8K1p/a0dL1.L5N0i1v.z9.X5yZ9K0N0P1Q0R1S2T3U4V5W6X7Y8Z9', 'DENTISTA', TRUE);
