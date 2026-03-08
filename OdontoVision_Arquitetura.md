# OdontoVision — Arquitetura Completa do Sistema
### Produto: BentoSystems · OdontoVision
### Versão do documento: 2.0 — definitiva para implementação

---

## 1. Visão Geral do Produto

**OdontoVision** é um sistema web de gestão de consultório odontológico desenvolvido pela **BentoSystems**. Ele cobre pacientes, agendamentos, atendimentos clínicos, odontograma, pagamentos, inadimplência e relatórios financeiros com isolamento total por dentista.

O produto é **replicável por consultório**: cada clínica recebe seu próprio site e banco de dados no Hostinger, reutilizando 100% do código — sem custo de infraestrutura adicional.

---

## 2. Decisões de Arquitetura (definitivas)

### 2.1 Stack Tecnológica

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| Frontend | React 18 + Vite + Tailwind CSS | SPA compilada, deploy estático |
| HTTP Client | Axios | Interceptors de token JWT |
| Backend | PHP 8.1+ (puro, sem framework) | Compatível com Hostinger shared hosting |
| Banco de Dados | MySQL 8.x | Já provisionado no servidor |
| Autenticação | JWT via firebase/php-jwt (Composer) | Stateless, funciona no shared hosting |
| Hospedagem | Hostinger — único plano para tudo | Zero custo adicional |

### 2.2 Monorepo no Hostinger — API e Frontend juntos

**Tudo roda no mesmo domínio, mesmo servidor, mesmo plano Hostinger.** A separação de pastas é apenas organizacional. O `.htaccess` faz o roteamento:

- Requisições para `/api/*` → PHP (`api/index.php`)
- Todas as outras rotas → `index.html` (React SPA)

```
https://khaki-mosquito-939437.hostingersite.com/         → React App (HTML estático)
https://khaki-mosquito-939437.hostingersite.com/api/...  → PHP API REST
```

O React é **compilado** (`npm run build`) gerando HTML/JS/CSS estático. Não há servidor Node.js rodando — o Apache do Hostinger serve os arquivos diretamente. **Nenhum serviço externo, nenhum custo adicional.**

### 2.3 Modelo de Replicação por Consultório (SaaS Lite)

Cada novo consultório = novo site no Hostinger + novo banco MySQL:

```
Consultório A: consultorioa.bentosystems.com.br  →  banco u406_consultorioa
Consultório B: consultoriob.bentosystems.com.br  →  banco u406_consultoriob
```

**Processo de deploy para novo consultório (5 passos):**
1. Criar novo site no painel Hostinger
2. Criar novo banco MySQL e importar `schema.sql`
3. Copiar todos os arquivos do site (idênticos ao anterior)
4. Editar **apenas** `api/config/config.php` com as credenciais do novo banco e novo domínio
5. Pronto — zero desenvolvimento adicional, custo zero de código

---

## 3. Credenciais e Configuração de Produção

### Arquivo `api/config/config.php` — único arquivo alterado por deploy

```php
<?php
// ================================================
// CONFIGURAÇÃO BENTOSYSTEMS · ODONTOVISION
// Edite SOMENTE este arquivo ao criar novo site
// ================================================

define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'u406693624_consultorio');
define('DB_USER', 'u406693624_admin_consulto');
define('DB_PASS', 'ConsultorioAdmin2026#@');

define('JWT_SECRET', 'consultorio_secret_key_muito_segura_e_longa_para_garantir_a_seguranca_do_sistema_2026');
define('JWT_EXPIRATION', 86400); // 24 horas em segundos

define('APP_URL', 'https://khaki-mosquito-939437.hostingersite.com');
define('API_URL', 'https://khaki-mosquito-939437.hostingersite.com/api');

define('DEBUG', false); // SEMPRE false em produção
date_default_timezone_set('America/Sao_Paulo');
```

### Usuários padrão já inseridos no banco

| Cargo | Email | Senha |
|-------|-------|-------|
| ADMIN | admin@consultorio.com | admin123 |
| DENTISTA | dentistabianca@consultorio.com | dentist123 |

> Trocar senhas imediatamente após o primeiro login em produção.

---

## 4. Estrutura de Diretórios Completa

```
public_html/                          ← raiz do site no Hostinger
│
├── .htaccess                         ← CRÍTICO: roteamento SPA + API + CORS
├── index.html                        ← build React gerado pelo Vite
├── assets/                           ← JS/CSS compilados pelo Vite
│   ├── index-[hash].js
│   └── index-[hash].css
│
└── api/                              ← Backend PHP completo
    ├── index.php                     ← entry point de TODAS as requisições /api/*
    ├── config/
    │   └── config.php                ← DB + JWT + URLs (único arquivo editado por deploy)
    ├── middleware/
    │   ├── AuthMiddleware.php        ← valida Bearer JWT, popula $auth
    │   └── PermissionMiddleware.php  ← verifica cargo para a rota
    ├── controllers/
    │   ├── AuthController.php
    │   ├── UsuarioController.php
    │   ├── PacienteController.php
    │   ├── AtendimentoController.php
    │   ├── AgendaController.php
    │   ├── OdontogramaController.php
    │   ├── ProcedimentoController.php
    │   ├── PagamentoController.php
    │   ├── ParcelaController.php
    │   ├── ReciboController.php
    │   └── RelatorioController.php
    ├── models/
    │   ├── Database.php              ← singleton PDO
    │   ├── Usuario.php
    │   ├── Paciente.php
    │   ├── Atendimento.php
    │   ├── Odontograma.php
    │   ├── Procedimento.php
    │   ├── Pagamento.php
    │   ├── Parcela.php
    │   └── Recibo.php
    ├── routes/
    │   └── Router.php               ← mapeia rotas para controllers
    └── vendor/                      ← Composer: firebase/php-jwt
```

**Código-fonte React (desenvolvimento local, não vai para o servidor):**
```
src/
├── main.jsx
├── App.jsx
├── context/
│   └── AuthContext.jsx              ← estado global: user, token, cargo
├── services/
│   └── api.js                      ← Axios + interceptor JWT + baseURL
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Pacientes.jsx
│   ├── Atendimentos.jsx
│   ├── Agenda.jsx
│   ├── Odontograma.jsx
│   ├── Procedimentos.jsx
│   ├── Pagamentos.jsx
│   ├── Inadimplentes.jsx
│   ├── Relatorios.jsx
│   └── Usuarios.jsx
└── components/
    ├── Layout/
    │   ├── Sidebar.jsx
    │   └── PrivateRoute.jsx         ← guard de rota por cargo
    ├── OdontogramaViewer.jsx        ← arcada FDI interativa
    ├── CalendarioAgenda.jsx
    ├── ModalPaciente.jsx
    ├── ModalAtendimento.jsx
    ├── ModalPagamento.jsx
    └── ui/                         ← Card, Badge, Modal, Button reutilizáveis
```

---

## 5. Arquivo `.htaccess` (raiz do site — completo)

```apache
Options -MultiViews
RewriteEngine On

# Segurança: bloquear acesso direto ao config.php
<Files "config.php">
    Order Allow,Deny
    Deny from all
</Files>

# Cabeçalhos CORS
<IfModule mod_headers.c>
    Header always set Access-Control-Allow-Origin "https://khaki-mosquito-939437.hostingersite.com"
    Header always set Access-Control-Allow-Methods "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    Header always set Access-Control-Allow-Headers "Authorization, Content-Type"
</IfModule>

# Preflight OPTIONS — responder sem passar pelo PHP
RewriteCond %{REQUEST_METHOD} OPTIONS
RewriteRule ^(.*)$ $1 [R=200,L]

# Rotas da API → PHP
RewriteRule ^api/(.*)$ api/index.php?route=$1 [QSA,L]

# SPA React — qualquer rota que não seja arquivo físico vai para index.html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

---

## 6. Schema do Banco de Dados

### `usuarios`
```
id | nome | email | senha(bcrypt) | cargo(ADMIN|DENTISTA|RECEPCIONISTA) | ativo | data_criacao
```

### `pacientes`
```
id | nome | data_nascimento | cpf(11 dígitos, sem máscara) | telefone | email |
endereco | observacoes | data_cadastro | declara_ir(bool) | cpf_pagante | nome_pagante |
dentista_responsavel_id(FK→usuarios) | pai_id(FK→pacientes) | mae_id | conjuge_id
```

### `atendimentos`
```
id | paciente_id | dentista_id | data_hora_inicio | data_hora_fim | duracao_minutos |
tipo_atendimento(CONSULTA|URGENCIA|RETORNO|MANUTENCAO|CHECKUP|AVALIACAO) |
status_atendimento(AGUARDANDO|EM_ATENDIMENTO|FINALIZADO|CANCELADO) |
is_agendado | data_hora_agendamento | motivo_consulta | diagnostico |
prescricao | observacoes_iniciais | observacoes_finais | data_retorno_sugerida
```

### `procedimentos`
```
id | atendimento_id | descricao | dente(int) | face(varchar) | valor | data_registro
```

### `pagamentos`
```
id | paciente_id | dentista_id | atendimento_id | valor_total |
metodo_pagamento(DINHEIRO|CARTAO_DEBITO|CARTAO_CREDITO|PIX|TRANSFERENCIA) |
parcelado(bool) | numero_parcelas | data_lancamento | observacoes
```

### `parcelas`
```
id | pagamento_id | numero_parcela | valor | data_vencimento | data_pagamento |
status(PENDENTE|PAGO|ATRASADO)
```

### `odontogramas`
```
id | paciente_id | dente(int, numeração FDI) | face | procedimento | observacoes | data_registro
```

### `recibos`
```
id | paciente_id | dentista_id | pagamento_id | valor | data_emissao | observacoes
```

---

## 7. Permissões por Cargo

| Módulo | ADMIN | DENTISTA | RECEPCIONISTA |
|--------|:-----:|:--------:|:-------------:|
| Dashboard Financeiro | ✅ Todos os dentistas | ✅ Apenas dados próprios | ❌ |
| Pacientes | ✅ CRUD total | ✅ CRUD total | ✅ Ver + Cadastrar |
| Atendimentos | ✅ Todos | ✅ Apenas os próprios | ✅ Visualizar todos |
| Agenda | ✅ Todos os dentistas | ✅ Apenas a própria | ✅ Ver todos |
| Odontograma | ✅ Editar todos | ✅ Editar | ✅ Apenas visualizar |
| Procedimentos | ✅ Todos | ✅ Apenas os próprios | ✅ Visualizar |
| Pagamentos | ✅ Todos | ✅ Apenas os próprios | ❌ |
| Inadimplentes | ✅ Todos | ✅ Apenas os próprios | ❌ |
| Relatórios | ✅ Todos | ✅ Apenas os próprios | ❌ |
| Usuários | ✅ CRUD total | ❌ | ❌ |

> **Regra de ouro de segurança:** o filtro `dentista_id = $auth->id` é **sempre aplicado no backend PHP**, extraído do token JWT. Nunca usar `dentista_id` enviado pelo frontend em queries financeiras.

---

## 8. Todos os Endpoints da API REST

**Base URL:** `https://khaki-mosquito-939437.hostingersite.com/api`

### Auth
```
POST   /auth/login                        → { token, user: {id, nome, cargo} }
POST   /auth/logout
GET    /auth/me
```

### Usuários (somente ADMIN)
```
GET    /usuarios                          ?cargo=&ativo=
POST   /usuarios
PUT    /usuarios/{id}
DELETE /usuarios/{id}
PATCH  /usuarios/{id}/toggle-ativo
```

### Pacientes
```
GET    /pacientes                         ?search=&page=
POST   /pacientes
GET    /pacientes/{id}
PUT    /pacientes/{id}
DELETE /pacientes/{id}
GET    /pacientes/{id}/odontograma
GET    /pacientes/{id}/pagamentos
GET    /pacientes/{id}/atendimentos
```

### Atendimentos
```
GET    /atendimentos                      ?status=&dentista_id=&data=&page=
POST   /atendimentos
GET    /atendimentos/{id}
PUT    /atendimentos/{id}
PATCH  /atendimentos/{id}/status          body: { status }
POST   /atendimentos/{id}/finalizar       body: { diagnostico, prescricao, observacoes_finais, data_retorno_sugerida }
```

### Agenda
```
GET    /agenda                            ?dentista_id=&mes=&ano=
POST   /agenda
PUT    /agenda/{id}
DELETE /agenda/{id}
```

### Odontograma
```
GET    /odontograma/{paciente_id}
POST   /odontograma
PUT    /odontograma/{id}
DELETE /odontograma/{id}
```

### Procedimentos
```
GET    /procedimentos                     ?atendimento_id=
POST   /procedimentos
PUT    /procedimentos/{id}
DELETE /procedimentos/{id}
```

### Pagamentos
```
GET    /pagamentos                        ?paciente_id=&inicio=&fim=&metodo=&parcelado=&page=
POST   /pagamentos                        → cria pagamento + gera parcelas automaticamente
GET    /pagamentos/{id}                   → inclui array de parcelas
PUT    /pagamentos/{id}
DELETE /pagamentos/{id}
```

### Parcelas
```
GET    /parcelas                          ?pagamento_id=&status=
PATCH  /parcelas/{id}/pagar              → data_pagamento=NOW(), status=PAGO
PATCH  /parcelas/{id}/estornar           → status=PENDENTE, data_pagamento=NULL
```

### Inadimplentes
```
GET    /inadimplentes                     ?periodo=&search=
```
> Executa UPDATE de status ATRASADO automaticamente antes de retornar dados.

### Relatórios
```
GET    /relatorios/dashboard              ?periodo=hoje|mes|ano|custom&inicio=&fim=
GET    /relatorios/comparativo
GET    /relatorios/csv/pagamentos         ?inicio=&fim=
GET    /relatorios/csv/parcelas-pendentes
GET    /relatorios/csv/inadimplencia
GET    /relatorios/csv/fluxo-caixa        ?ano=
```

### Recibos
```
POST   /recibos
GET    /recibos/{id}
GET    /recibos/{id}/pdf
```

---

## 9. Fluxos Principais do Sistema

### 9.1 Autenticação e Guards

```
1. POST /api/auth/login { email, senha }
2. PHP: password_verify() → gera JWT { id, nome, cargo }, expira 24h
3. Frontend: salva token no localStorage
4. Axios interceptor: injeta "Authorization: Bearer {token}" em toda request
5. PrivateRoute.jsx: verifica cargo antes de renderizar cada página
6. PHP AuthMiddleware: valida token em toda rota protegida da API
```

### 9.2 Fluxo Completo de Atendimento → Pagamento

```
1. [RECEPCIONISTA/DENTISTA] Cria agendamento
   → POST /agenda → INSERT atendimentos (is_agendado=true, status=AGUARDANDO)

2. [DENTISTA] Inicia atendimento
   → PATCH /atendimentos/{id}/status { status: "EM_ATENDIMENTO" }
   → Backend: data_hora_inicio = NOW()

3. [DENTISTA] Durante o atendimento
   → POST /procedimentos (registra procedimentos)
   → POST /odontograma (atualiza dentes)

4. [DENTISTA] Finaliza atendimento
   → POST /atendimentos/{id}/finalizar { diagnostico, prescricao, observacoes_finais, data_retorno_sugerida }
   → Backend: status=FINALIZADO, data_hora_fim=NOW(), calcula duracao_minutos

5. [DENTISTA] Clica em "Ir para Pagamento"
   → Modal Novo Pagamento com paciente_id e dentista_id pré-preenchidos do atendimento

6. [DENTISTA] Registra pagamento
   → POST /pagamentos { paciente_id, dentista_id, atendimento_id, valor_total, metodo, parcelado, numero_parcelas }
   → Backend: cria pagamento + gera N parcelas com vencimentos mensais

7. Opcional: POST /recibos → GET /recibos/{id}/pdf (download)
```

### 9.3 Geração Automática de Parcelas (lógica PHP)

```php
$valorParcela = round($valorTotal / $numeroParcelas, 2);
$dataBase = new DateTime($dataLancamento);

for ($i = 1; $i <= $numeroParcelas; $i++) {
    $vencimento = clone $dataBase;
    $vencimento->modify("+{$i} month");
    // INSERT parcelas (pagamento_id, $i, $valorParcela, $vencimento->format('Y-m-d'), 'PENDENTE')
}
```

### 9.4 Atualização Automática de Inadimplentes

```sql
-- Executado a cada GET /inadimplentes, antes de retornar dados:
UPDATE parcelas
SET status = 'ATRASADO'
WHERE status = 'PENDENTE'
  AND data_vencimento < CURDATE();
```

### 9.5 Isolamento Financeiro por Dentista

```php
// CORRETO — dentista_id sempre vem do token JWT:
$dentista_id = $this->auth->id;
$stmt = $pdo->prepare("SELECT * FROM pagamentos WHERE dentista_id = :id");
$stmt->execute([':id' => $dentista_id]);

// PROIBIDO — nunca usar parâmetro da request para filtro financeiro de dentista:
// $dentista_id = $_GET['dentista_id']; ← NUNCA FAZER ISSO
```

---

## 10. Telas Mapeadas (baseado nos protótipos Figma)

### Dashboard
- Filtros: Hoje / Mês / Ano / Personalizado
- Cards: Total Geral | Recebido | Pendente | Ticket Médio
- Gráfico de barras: Evolução Mensal (12 meses)
- Gráfico de pizza: Por Método de Pagamento
- Tabela: Top 5 Pacientes por valor

### Pacientes
- Listagem: Nome, Idade calculada, CPF formatado, Telefone, Data Nascimento
- Busca por nome ou CPF
- Modal detalhes — 3 abas: **Informações | Odontograma | Pagamentos**
- Modal criar/editar com todos os campos + vínculos familiares (pai, mãe, cônjuge)

### Atendimentos
- Filtros por status (chips): AGUARDANDO | EM_ATENDIMENTO | FINALIZADO | CANCELADO
- Filtro por dentista (ADMIN) e data
- Ações por linha: **Iniciar → Finalizar → Cobrar**
- Modal finalização: diagnóstico, prescrição, observações, data de retorno

### Agenda
- Calendário mensal com slots por dentista
- Filtro por dentista
- Clique em dia/slot → criar agendamento
- Clique em evento → ver/editar

### Odontograma
- Busca de paciente (typeahead)
- Arcada Superior: 18,17,16,15,14,13,12,11 | 21,22,23,24,25,26,27,28
- Arcada Inferior: 48,47,46,45,44,43,42,41 | 31,32,33,34,35,36,37,38
- Cores por status: Saudável(verde) | Cárie(vermelho) | Restauração(azul) | Canal(roxo) | Prótese(amarelo) | Implante(ciano) | Extraído(cinza escuro) | Ausente(cinza claro) | Fratura(vermelho escuro)
- Clique em dente → modal: status, face (V/L/M/D/O), procedimento, observações

### Pagamentos
- Cards: Total | Total Pago | Total Pendente | Parcelados
- Filtros: paciente, método, status, período
- Linha expansível com parcelas + botão **Confirmar Pagamento**
- Modal novo pagamento: campos + parcelado toggle + valor/parcela em tempo real

### Inadimplentes
- Cards: Total Inadimplentes | Total em Atraso | Parcelas Vencidas
- Listagem: paciente, telefone, CPF, valor, dias de atraso

### Relatórios
- Comparação Mês Atual vs Mês Anterior (botão atualizar)
- Exports CSV: Pagamentos por Período | Parcelas Pendentes | Inadimplência | Fluxo de Caixa

### Usuários (ADMIN)
- Cards: Total | Ativos | Dentistas | Recepcionistas
- Tabela com badges de cargo e status
- Modal criar/editar usuário, botão desativar

---

## 11. Padrão Visual

- **Sidebar:** fundo azul escuro, ícones brancos, item ativo em azul claro
- **Cards:** fundo branco, `rounded-lg`, `shadow-sm`, ícone colorido por categoria
- **Badges de status:**
  - AGUARDANDO → amarelo | EM_ATENDIMENTO → azul | FINALIZADO → verde | CANCELADO → cinza
  - ATRASADO → vermelho | PENDENTE → amarelo | PAGO → verde
  - ADMIN → roxo | DENTISTA → azul | RECEPCIONISTA → verde
- **Botões primários:** `bg-blue-600 text-white`
- **Tipografia:** Inter ou system sans-serif

---

## 12. Segurança

| Item | Implementação |
|------|--------------|
| Senhas | `password_hash($senha, PASSWORD_BCRYPT, ['cost' => 12])` |
| JWT | Secret longo, expiração 24h, validado em toda requisição |
| SQL Injection | PDO + prepared statements em 100% das queries |
| CORS | Apenas o domínio do site autorizado no .htaccess |
| HTTPS | Let's Encrypt gratuito — obrigatório no Hostinger |
| Inputs | `filter_var`, `htmlspecialchars`, validação de tipo no backend |
| Isolamento | `dentista_id` sempre do JWT, nunca do request body/query |
| Config | `config.php` bloqueado contra acesso direto via .htaccess |
| Debug | `DEBUG = false` em produção — nunca expor stack traces |

---

## 13. Deploy no Hostinger

### Deploy inicial

```bash
# 1. Build React (local)
npm run build
# Gera dist/ com index.html + assets/

# 2. Upload via FTP (FileZilla) ou Git
#    dist/* → public_html/
#    api/   → public_html/api/
#    .htaccess → public_html/.htaccess

# 3. Instalar dependências PHP (via SSH ou terminal Hostinger)
cd public_html/api && composer install --no-dev

# 4. Banco de dados
#    Hostinger painel → MySQL → Criar banco
#    phpMyAdmin → Importar schema.sql

# 5. Editar config.php com credenciais reais
```

### Novo consultório (replicação)

```bash
# Hostinger: criar novo site/subdomínio
# Hostinger: criar novo banco MySQL → importar schema.sql
# FTP: copiar arquivos (idênticos)
# Editar APENAS api/config/config.php:
#   DB_NAME, DB_USER, DB_PASS, APP_URL, API_URL
```

---

## 14. Ordem de Implementação Recomendada

1. Estrutura base — pastas, Vite+React, Tailwind, Axios, PHP Router, config
2. Auth — login PHP + JWT + AuthContext React + PrivateRoute + Sidebar
3. Pacientes — CRUD completo com modal e busca
4. Atendimentos — listagem por status + fluxo iniciar/finalizar
5. Agenda — calendário com criação de agendamentos
6. Odontograma — componente visual FDI interativo
7. Pagamentos + Parcelas — CRUD + geração automática + baixa manual
8. Inadimplentes — atualização automática de status + listagem
9. Dashboard — queries agregadas + gráficos
10. Relatórios — comparativo + exports CSV
11. Usuários — CRUD restrito ao ADMIN
12. Deploy — build, FTP, banco, testes em produção

---

*BentoSystems · OdontoVision — Arquitetura v2.0*
