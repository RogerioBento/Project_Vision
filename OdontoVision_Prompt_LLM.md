# PROMPT DE IMPLEMENTAÇÃO — BentoSystems · OdontoVision
### Cole este prompt integralmente no início de uma nova sessão com a LLM

---

## Contexto e Missão

Você irá implementar o **OdontoVision**, sistema web completo de gestão de consultório odontológico da **BentoSystems**. O banco de dados MySQL já existe no servidor. Sua missão é criar toda a aplicação: **backend em PHP (API REST)** e **frontend em React (Vite + Tailwind CSS)**, pronta para subir no Hostinger sem nenhum serviço externo ou custo adicional.

---

## Decisões de arquitetura já tomadas — não questione, implemente

### Stack obrigatória

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| HTTP Client | Axios com interceptor JWT |
| Backend | PHP 8.1+ puro (sem framework) |
| Autenticação | JWT via `firebase/php-jwt` (Composer) |
| Banco | MySQL 8.x (já provisionado) |
| Hospedagem | Hostinger shared hosting — tudo num único site |

### Como tudo roda junto no Hostinger

O React é **compilado** (`npm run build`) gerando arquivos estáticos (`index.html + assets/`). O `.htaccess` roteia: `/api/*` vai para o PHP, todo o resto vai para o `index.html`. **Não há Node.js rodando em produção.** Estrutura final em `public_html/`:

```
public_html/
├── .htaccess         ← roteamento (SPA + API + CORS)
├── index.html        ← build React
├── assets/           ← JS/CSS compilados
└── api/              ← PHP completo
    ├── index.php
    ├── config/config.php
    ├── middleware/
    ├── controllers/
    ├── models/
    ├── routes/
    └── vendor/       ← Composer
```

### Arquivo `.htaccess` obrigatório (raiz do site)

```apache
Options -MultiViews
RewriteEngine On

<Files "config.php">
    Order Allow,Deny
    Deny from all
</Files>

<IfModule mod_headers.c>
    Header always set Access-Control-Allow-Origin "https://khaki-mosquito-939437.hostingersite.com"
    Header always set Access-Control-Allow-Methods "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    Header always set Access-Control-Allow-Headers "Authorization, Content-Type"
</IfModule>

RewriteCond %{REQUEST_METHOD} OPTIONS
RewriteRule ^(.*)$ $1 [R=200,L]

RewriteRule ^api/(.*)$ api/index.php?route=$1 [QSA,L]

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### Arquivo de configuração (`api/config/config.php`)

```php
<?php
define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'u406693624_consultorio');
define('DB_USER', 'u406693624_admin_consulto');
define('DB_PASS', 'ConsultorioAdmin2026#@');
define('JWT_SECRET', 'consultorio_secret_key_muito_segura_e_longa_para_garantir_a_seguranca_do_sistema_2026');
define('JWT_EXPIRATION', 86400);
define('APP_URL', 'https://khaki-mosquito-939437.hostingersite.com');
define('API_URL', 'https://khaki-mosquito-939437.hostingersite.com/api');
define('DEBUG', false);
date_default_timezone_set('America/Sao_Paulo');
```

---

## Schema do Banco de Dados (já existe no servidor — não recriar)

```sql
-- usuarios: id, nome, email, senha(bcrypt), cargo(ADMIN|DENTISTA|RECEPCIONISTA), ativo, data_criacao
-- pacientes: id, nome, data_nascimento, cpf(11 dígitos sem máscara), telefone, email,
--            endereco, observacoes, data_cadastro, declara_ir(bool), cpf_pagante, nome_pagante,
--            dentista_responsavel_id(FK→usuarios), pai_id(FK→pacientes), mae_id, conjuge_id
-- atendimentos: id, paciente_id, dentista_id, data_hora_inicio, data_hora_fim, duracao_minutos,
--               tipo_atendimento(CONSULTA|URGENCIA|RETORNO|MANUTENCAO|CHECKUP|AVALIACAO),
--               status_atendimento(AGUARDANDO|EM_ATENDIMENTO|FINALIZADO|CANCELADO),
--               is_agendado(bool), data_hora_agendamento, motivo_consulta, diagnostico,
--               prescricao, observacoes_iniciais, observacoes_finais, data_retorno_sugerida
-- procedimentos: id, atendimento_id, descricao, dente(int), face(varchar), valor, data_registro
-- pagamentos: id, paciente_id, dentista_id, atendimento_id, valor_total,
--             metodo_pagamento(DINHEIRO|CARTAO_DEBITO|CARTAO_CREDITO|PIX|TRANSFERENCIA),
--             parcelado(bool), numero_parcelas, data_lancamento, observacoes
-- parcelas: id, pagamento_id, numero_parcela, valor, data_vencimento, data_pagamento,
--           status(PENDENTE|PAGO|ATRASADO)
-- odontogramas: id, paciente_id, dente(int, numeração FDI), face, procedimento, observacoes, data_registro
-- recibos: id, paciente_id, dentista_id, pagamento_id, valor, data_emissao, observacoes
```

**Usuários padrão já inseridos:**
- Admin: `admin@consultorio.com` / `admin123`
- Dentista: `dentistabianca@consultorio.com` / `dentist123`

---

## Permissões por Cargo

| Módulo | ADMIN | DENTISTA | RECEPCIONISTA |
|--------|:-----:|:--------:|:-------------:|
| Dashboard Financeiro | ✅ Todos | ✅ Só os próprios | ❌ |
| Pacientes | ✅ CRUD | ✅ CRUD | ✅ Ver + Cadastrar |
| Atendimentos | ✅ Todos | ✅ Próprios | ✅ Ver todos |
| Agenda | ✅ Todos | ✅ Própria | ✅ Ver todos |
| Odontograma | ✅ Editar | ✅ Editar | ✅ Só ver |
| Procedimentos | ✅ Todos | ✅ Próprios | ✅ Ver |
| Pagamentos | ✅ Todos | ✅ Próprios | ❌ |
| Inadimplentes | ✅ Todos | ✅ Próprios | ❌ |
| Relatórios | ✅ Todos | ✅ Próprios | ❌ |
| Usuários | ✅ CRUD | ❌ | ❌ |

**REGRA CRÍTICA DE SEGURANÇA:** Em toda query financeira de DENTISTA, o `dentista_id` **sempre vem do token JWT decodificado** (`$auth->id`), nunca do request body ou query string. Isso garante que um dentista nunca veja dados de outro.

```php
// CORRETO:
$dentista_id = $auth->id; // do JWT
// PROIBIDO:
$dentista_id = $_GET['dentista_id']; // nunca para filtros financeiros de dentista
```

---

## Requisitos por Módulo

### Auth
- Login: `POST /api/auth/login` → valida bcrypt → retorna JWT `{id, nome, cargo}` com 24h de expiração
- Frontend: token no `localStorage`, injetado pelo Axios em toda request
- `PrivateRoute.jsx` protege rotas por cargo no React
- `AuthMiddleware.php` valida token em toda rota protegida no PHP

### Pacientes
- CRUD completo com busca por nome/CPF
- Campos: Nome, Data de Nascimento, CPF (máscara `XXX.XXX.XXX-XX`), Telefone (máscara `(XX) XXXXX-XXXX`), Email, Endereço, Observações, Declara IR (boolean), Dentista Responsável, Pai/Mãe/Cônjuge (selects de outros pacientes)
- Idade: calcular com `TIMESTAMPDIFF(YEAR, data_nascimento, CURDATE())` no backend — nunca enviar raw date para o frontend calcular
- Modal de detalhes com 3 abas: **Informações | Odontograma | Pagamentos**

### Atendimentos
- Listagem com filtro por status: AGUARDANDO | EM_ATENDIMENTO | FINALIZADO | CANCELADO
- Fluxo: **Iniciar** → `PATCH status=EM_ATENDIMENTO` | **Finalizar** → modal → `POST /finalizar` | **Cobrar** → abre modal Pagamento pré-preenchido
- Finalização: campos diagnóstico, prescrição, observações finais, data de retorno sugerida
- Após finalizar: botão "Ir para Pagamento" abre modal com `paciente_id` e `dentista_id` vindos do atendimento

### Agenda
- Calendário mensal
- ADMIN vê todos os dentistas; DENTISTA vê apenas a própria agenda
- Clique em slot → criar agendamento → INSERT `atendimentos` com `is_agendado=true, status=AGUARDANDO`

### Odontograma
- Numeração FDI:
  - Arcada Superior: 18,17,16,15,14,13,12,11 | 21,22,23,24,25,26,27,28
  - Arcada Inferior: 48,47,46,45,44,43,42,41 | 31,32,33,34,35,36,37,38
- Colorir dente por status: Saudável(verde) | Cárie(vermelho) | Restauração(azul) | Canal(roxo) | Prótese(amarelo) | Implante(ciano) | Extraído(cinza escuro) | Ausente(cinza claro) | Fratura(vermelho escuro)
- Clique → modal: status, face (V/L/M/D/O), procedimento, observações

### Pagamentos
- Cards: Total de Pagamentos | Total Pago | Total Pendente | Parcelados
- Modal "Novo Pagamento": Paciente, Dentista, Valor Total, Método, Parcelado toggle, Nº Parcelas, valor/parcela calculado em tempo real no frontend
- Ao salvar: PHP gera N parcelas com vencimentos mensais progressivos
- Linha expansível na listagem: mostra parcelas com botão **Confirmar Pagamento** por parcela

### Inadimplentes
- A cada GET: executar `UPDATE parcelas SET status='ATRASADO' WHERE status='PENDENTE' AND data_vencimento < CURDATE()`
- Cards: Total Inadimplentes | Total em Atraso (R$) | Parcelas Vencidas
- Listagem: paciente, telefone, CPF, valor em atraso, dias de atraso

### Dashboard
- Filtros: Hoje / Mês / Ano / Personalizado
- Cards: Total Geral | Recebido (parcelas PAGO) | Pendente (parcelas PENDENTE+ATRASADO) | Ticket Médio
- Queries de métricas:
  ```sql
  -- Total Geral
  SELECT SUM(valor_total) FROM pagamentos WHERE dentista_id=? AND data_lancamento BETWEEN ? AND ?
  -- Recebido
  SELECT SUM(p.valor) FROM parcelas p JOIN pagamentos pg ON p.pagamento_id=pg.id
  WHERE pg.dentista_id=? AND p.status='PAGO' AND p.data_pagamento BETWEEN ? AND ?
  -- Ticket Médio
  SELECT SUM(valor_total)/COUNT(DISTINCT paciente_id) FROM pagamentos WHERE dentista_id=?
  ```
- Gráfico de barras: evolução dos últimos 12 meses
- Gráfico de pizza: por método de pagamento
- Top 5 pacientes por valor total

### Relatórios
- Comparativo mês atual vs anterior: cards com variação percentual
- Exports CSV via `fputcsv` PHP com header `Content-Disposition: attachment; filename=...csv`:
  - Pagamentos por Período (filtro início/fim)
  - Parcelas Pendentes
  - Relatório de Inadimplência
  - Fluxo de Caixa Mensal (filtro por ano)

### Usuários (somente ADMIN)
- CRUD completo
- Cards: Total | Ativos | Dentistas | Recepcionistas
- Botão desativar: seta `ativo=false`, não exclui o registro

---

## Todos os Endpoints

```
POST   /api/auth/login
GET    /api/auth/me

GET    /api/usuarios                   ?cargo=&ativo=
POST   /api/usuarios
PUT    /api/usuarios/{id}
PATCH  /api/usuarios/{id}/toggle-ativo

GET    /api/pacientes                  ?search=&page=
POST   /api/pacientes
GET    /api/pacientes/{id}
PUT    /api/pacientes/{id}
DELETE /api/pacientes/{id}
GET    /api/pacientes/{id}/odontograma
GET    /api/pacientes/{id}/pagamentos
GET    /api/pacientes/{id}/atendimentos

GET    /api/atendimentos               ?status=&dentista_id=&data=
POST   /api/atendimentos
GET    /api/atendimentos/{id}
PUT    /api/atendimentos/{id}
PATCH  /api/atendimentos/{id}/status
POST   /api/atendimentos/{id}/finalizar

GET    /api/agenda                     ?dentista_id=&mes=&ano=
POST   /api/agenda
PUT    /api/agenda/{id}
DELETE /api/agenda/{id}

GET    /api/odontograma/{paciente_id}
POST   /api/odontograma
PUT    /api/odontograma/{id}
DELETE /api/odontograma/{id}

GET    /api/procedimentos              ?atendimento_id=
POST   /api/procedimentos
PUT    /api/procedimentos/{id}
DELETE /api/procedimentos/{id}

GET    /api/pagamentos                 ?paciente_id=&inicio=&fim=&metodo=&parcelado=
POST   /api/pagamentos
GET    /api/pagamentos/{id}
PUT    /api/pagamentos/{id}
DELETE /api/pagamentos/{id}

GET    /api/parcelas                   ?pagamento_id=&status=
PATCH  /api/parcelas/{id}/pagar
PATCH  /api/parcelas/{id}/estornar

GET    /api/inadimplentes              ?periodo=&search=

GET    /api/relatorios/dashboard       ?periodo=&inicio=&fim=
GET    /api/relatorios/comparativo
GET    /api/relatorios/csv/pagamentos  ?inicio=&fim=
GET    /api/relatorios/csv/parcelas-pendentes
GET    /api/relatorios/csv/inadimplencia
GET    /api/relatorios/csv/fluxo-caixa ?ano=

POST   /api/recibos
GET    /api/recibos/{id}
GET    /api/recibos/{id}/pdf
```

---

## Padrão Visual

Seguir rigorosamente o design do protótipo:
- **Sidebar:** fundo azul escuro (`#1e3a5f`), texto/ícones brancos, item ativo com fundo azul médio
- **Cards:** fundo branco, bordas arredondadas (`rounded-lg`), sombra suave (`shadow-sm`)
- **Badges:**
  - Status atendimento: AGUARDANDO=amarelo | EM_ATENDIMENTO=azul | FINALIZADO=verde | CANCELADO=cinza
  - Status parcela: PENDENTE=amarelo | PAGO=verde | ATRASADO=vermelho
  - Cargo: ADMIN=roxo | DENTISTA=azul | RECEPCIONISTA=verde
- **Botões primários:** `bg-blue-600 hover:bg-blue-700 text-white rounded-md`

---

## Instruções de Implementação

1. **Implemente módulo por módulo** nesta ordem exata:
   ```
   Auth → Layout/Sidebar → Pacientes → Atendimentos → Agenda →
   Odontograma → Pagamentos+Parcelas → Inadimplentes → Dashboard → Relatórios → Usuários
   ```

2. **Para cada módulo, entregue tudo:**
   - Model PHP (queries PDO com prepared statements)
   - Controller PHP (todos os endpoints do módulo)
   - Página React completa e funcional
   - Componentes auxiliares necessários

3. **Padrão de resposta PHP obrigatório:**
   ```php
   header('Content-Type: application/json');
   // Sucesso:
   echo json_encode(['success' => true, 'data' => $dados]);
   // Erro:
   http_response_code(400);
   echo json_encode(['success' => false, 'message' => 'Mensagem de erro']);
   ```

4. **Axios base (`src/services/api.js`):**
   ```javascript
   import axios from 'axios';
   const api = axios.create({ baseURL: 'https://khaki-mosquito-939437.hostingersite.com/api' });
   api.interceptors.request.use(config => {
     const token = localStorage.getItem('token');
     if (token) config.headers.Authorization = `Bearer ${token}`;
     return config;
   });
   export default api;
   ```

5. **Segurança não negociável:**
   - PDO prepared statements em 100% das queries
   - `dentista_id` sempre do JWT no backend
   - `DEBUG = false` em produção
   - `config.php` bloqueado via `.htaccess`

---

## Checklist de Entregáveis

Ao final, o sistema deve ter:
- [ ] `.htaccess` configurado para SPA + API no mesmo domínio
- [ ] Backend PHP com todos os endpoints funcionando
- [ ] Auth JWT com guards por cargo (frontend + backend)
- [ ] CRUD completo: Pacientes, Atendimentos, Agenda, Odontograma, Pagamentos, Usuários
- [ ] Fluxo completo: Agendamento → Atendimento → Finalização → Pagamento → Parcelas
- [ ] Geração automática de parcelas com vencimentos mensais
- [ ] Atualização automática de status ATRASADO
- [ ] Odontograma interativo com numeração FDI e colorização por status
- [ ] Dashboard financeiro isolado por dentista
- [ ] Exports CSV de todos os relatórios (`fputcsv` PHP)
- [ ] Padrão visual respeitado (sidebar azul, cards brancos, badges coloridos)
- [ ] Instruções de deploy no Hostinger + processo de replicação para novo consultório

---

*BentoSystems · OdontoVision — Prompt de Implementação v2.0*
