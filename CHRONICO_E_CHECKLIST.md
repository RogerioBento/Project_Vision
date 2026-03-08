# OdontoVision — Crônico do Projeto e Checklist vs Arquitetura

**Produto:** BentoSystems · OdontoVision  
**Documento de referência:** `OdontoVision_Arquitetura.md`  
**Última atualização:** março 2026

---

## 1. Resumo do que foi feito (cronológico)

### 1.1 Base e deploy

- **Stack:** React 18 + Vite + Tailwind CSS (frontend), PHP 8.1+ sem framework (API), MySQL 8.x, JWT (firebase/php-jwt).
- **Monorepo no Hostinger:** mesmo domínio; `.htaccess` encaminha `/api/*` para `api/index.php` e o restante para `index.html` (SPA).
- **Configuração única por deploy:** `api/config/config.php` (DB_*, JWT_*, APP_URL, API_URL).
- **Deploy:** build em `dist/`; em produção usa-se `public_html/` com `.htaccess` específico (evita 403), `index.html` do build, `assets/` e `api/`.
- **Documentação de deploy:** `DEPLOY_HOSTINGER.md` com passos, resumo rápido e seção “Se der 403 ou tela em branco”.

### 1.2 Módulos implementados (backend + frontend)

| Módulo        | Backend | Frontend | Observação |
|---------------|--------|----------|------------|
| Auth          | ✅     | ✅       | Login, logout, GET /auth/me, AuthContext, PrivateRoute, tela Login |
| Layout/Sidebar| —      | ✅       | Menu por cargo (ADMIN, DENTISTA, RECEPCIONISTA) |
| Pacientes     | ✅     | ✅       | CRUD, busca, modal detalhes (Informações \| Odontograma \| Pagamentos), vínculos familiares |
| Atendimentos  | ✅     | ✅       | Listagem por status, criar, iniciar, finalizar, modal finalização |
| Agenda        | ✅     | ✅       | Usa atendimentos com `is_agendado=1`; calendário mensal; criar/editar/excluir |
| Odontograma   | ✅     | ✅       | Por paciente; componente visual FDI; registro por dente/face |
| Pagamentos    | ✅     | ✅       | CRUD, criação de parcelas automática, listagem com parcelas expansíveis |
| Parcelas      | ✅     | ✅       | Listar, pagar, estornar |
| Inadimplentes | ✅     | ✅       | Atualização automática de status ATRASADO; listagem e filtros |
| Dashboard     | ✅     | ✅       | Cards e gráficos; filtro por período (hoje/mês/ano/personalizado); parâmetro `periodo` corrigido |
| Relatórios    | ✅     | ✅       | Comparativo mês atual vs anterior; exports CSV (pagamentos, parcelas pendentes, inadimplência, fluxo de caixa) |
| Usuários      | ✅     | ✅       | CRUD (ADMIN); toggle ativo; GET /usuarios/dentistas para dropdowns |

### 1.3 Validações e melhorias aplicadas

- **Validação de CPF:** backend em `PacienteController` e `CpfHelper`; frontend em formulário de paciente e campo CPF do pagante.
- **Finalizar atendimento:** data de retorno obrigatória e **maior que hoje** (front e back).
- **Atendimentos:** botão **Odontograma** (qualquer status) e **Cobrar** (quando finalizado), levando à tela de Odontograma e à de Pagamentos com paciente/atendimento vinculados.
- **Pagamentos:** opção **Imprimir recibo** na linha expandida (janela com recibo + `window.print()`).
- **Pacientes:** filtro por **nome ou CPF**; botão Limpar e `load('')` para listar todos.
- **Dashboard:** parâmetros da API ajustados (`periodo` vs `inicio`/`fim`) para o filtro “dinheiro recebido” funcionar.
- **Odontograma (design):** componente **OdontogramaVisual** com caixa “Como usar”, legenda de status (Saudável, Implante, Cárie, etc.), arcadas superior e inferior com numeração FDI e linha média; usado no modal do paciente e na página Odontograma.
- **Odontograma (fluxo):** busca por **nome ou CPF**; abertura com paciente já selecionado quando vem de Atendimentos/modal; botão “Abrir odontograma completo” no modal; clique no dente abre formulário de registro.
- **Cadastro de paciente:** `formatCPF` em `src/utils/formatters.js` ajustado para não cortar os dois últimos dígitos (CPF e CPF do pagante).

### 1.4 Usuários e senhas no banco

- **Problema inicial:** hash da senha da dentista no banco inválido; login com `dentist123` falhava.
- **Solução:** script Node `scripts/gerar-sql-usuarios.cjs` (bcryptjs) gera `scripts/usuarios_odontovision.sql` com hashes compatíveis com PHP; usuário executou o SQL no phpMyAdmin. Usuários/senhas OK (Dra. Bianca, Vera, Carla, Dr. Adriano, etc.).
- **Regra no .htaccess:** `RewriteRule ^api/scripts/ - [L]` para que `api/scripts/` não seja encaminhado ao Router (evita 401 em scripts PHP antigos, se ainda existirem).

### 1.5 Deploy e 403 no Hostinger

- **403 ao acessar a aplicação:** causado em alguns planos pelo uso de `<Location "/api/config">` no `.htaccess`.
- **Ajuste:** `public_html/.htaccess` reescrito **sem** `<Location>`; bloqueio de `api/config` feito com `RewriteRule ^api/config/ - [F,L]`; Options apenas `-Indexes`.
- **Conteúdo de public_html:** `index.html` (cópia de `dist/index.html`), `assets/` e `api/` para deploy; uso do `.htaccess` de `public_html` documentado em `DEPLOY_HOSTINGER.md`.

### 1.6 Rollback (backup antes das melhorias)

- Pasta **`_rollback_antes_melhorias/`** com cópia dos arquivos alterados pelas melhorias (controllers, models, utils, formatters, modals).
- **`_rollback_antes_melhorias/README_ROLLBACK.md`** com instruções e comandos PowerShell para restaurar. Mantida para uso em upgrades futuros, se necessário reverter.

---

## 2. Checklist vs documento de arquitetura

### 2.1 Estrutura de diretórios (Arquitetura §4)

| Item arquitetura | Status | Observação |
|------------------|--------|------------|
| public_html/.htaccess | ✅ | Versão em `public_html/` (sem `<Location>`) |
| public_html/index.html + assets/ | ✅ | Do build (dist/) |
| api/index.php, config/, middleware/, controllers/, models/, routes/, vendor/ | ✅ | Implementado |
| AuthMiddleware, PermissionMiddleware | ✅ | AuthMiddleware sim; PermissionMiddleware não existe como arquivo separado — regras por controller/rota |
| AuthController, UsuarioController, PacienteController, AtendimentoController | ✅ | |
| AgendaController | ❌ | Agenda é tratada em AtendimentoController (agenda(), createAgenda()) |
| OdontogramaController, PagamentoController, ParcelaController | ✅ | |
| ProcedimentoController | ❌ | Não implementado como controller separado; procedimentos no odontograma |
| ReciboController | ❌ | Não implementado; recibo é impressão no front (window.print) com dados do pagamento |
| RelatorioController | ✅ | |
| InadimplenteController | ✅ | (não listado na arquitetura mas implementado) |
| Models: Database, Usuario, Paciente, Atendimento, Odontograma, Procedimento, Pagamento, Parcela, Recibo | Parcial | Procedimento e Recibo não têm model/controller; resto ✅ |
| src/: main.jsx, App.jsx, context/, services/, pages/, components/ | ✅ | Estrutura equivalente; alguns nomes de componentes diferentes (ex.: OdontogramaVisual) |

### 2.2 Endpoints da API (Arquitetura §8)

| Grupo | Status | Observação |
|-------|--------|------------|
| Auth: login, logout, GET /auth/me | ✅ | |
| Usuários: GET/POST/PUT/DELETE /usuarios, PATCH toggle-ativo | ✅ | GET /usuarios/dentistas também |
| Pacientes: CRUD + /odontograma, /pagamentos, /atendimentos | ✅ | |
| Atendimentos: CRUD, PATCH status, POST finalizar | ✅ | |
| Agenda: GET/POST/PUT/DELETE /agenda | ✅ | Via AtendimentoController |
| Odontograma: GET por paciente, POST, PUT/DELETE registro | ✅ | Rotas /odontograma/registro/{id} |
| Procedimentos: GET/POST/PUT/DELETE | ❌ | Não exposto como API separada |
| Pagamentos: CRUD, GET com parcelas | ✅ | |
| Parcelas: GET, PATCH pagar/estornar | ✅ | |
| Inadimplentes: GET | ✅ | |
| Relatórios: dashboard, comparativo, CSV (pagamentos, parcelas-pendentes, inadimplencia, fluxo-caixa) | ✅ | |
| Recibos: POST, GET, GET pdf | ❌ | Recibo só no front (imprimir) |

### 2.3 Schema e permissões (Arquitetura §6 e §7)

| Item | Status |
|------|--------|
| Tabelas usuarios, pacientes, atendimentos, parcelas, pagamentos, odontogramas | ✅ |
| Tabelas procedimentos, recibos | ❌ não utilizadas / não implementadas no código |
| Isolamento por dentista (dentista_id do JWT) | ✅ aplicado nos controllers |
| Permissões por cargo (ADMIN/DENTISTA/RECEPCIONISTA) | ✅ via PrivateRoute e lógica no back |

### 2.4 Segurança (Arquitetura §12)

| Item | Status |
|------|--------|
| Senhas com bcrypt (cost 12) | ✅ |
| JWT validado em rotas protegidas | ✅ |
| PDO + prepared statements | ✅ |
| CORS no .htaccess | ✅ |
| config.php bloqueado | ✅ (RewriteRule ^api/config/ - [F,L]) |
| DEBUG = false em produção | ✅ em config.php |
| dentista_id do JWT, nunca do request | ✅ |

### 2.5 Deploy e replicação (Arquitetura §13)

| Item | Status |
|------|--------|
| npm run build → dist/ | ✅ |
| dist/* + api/ + .htaccess → public_html | ✅ Documentado em DEPLOY_HOSTINGER.md |
| Uso de public_html/.htaccess (evitar 403) | ✅ |
| schema.sql importado no Hostinger | ✅ |
| config.php editado por deploy | ✅ |
| Replicação: novo site + novo banco + copiar arquivos + editar só config.php | ✅ descrito na arquitetura e no deploy |

### 2.6 Pendências / não implementado (em relação à arquitetura)

- **ProcedimentoController** e model **Procedimento** como entidade separada (arquitetura prevê CRUD de procedimentos por atendimento).
- **ReciboController** e model **Recibo**; endpoint GET /recibos/{id}/pdf (hoje o recibo é apenas impressão no front).
- **PermissionMiddleware** como arquivo dedicado (hoje a verificação de cargo está nos controllers/rotas).

---

## 3. Estrutura atual do projeto (pós limpeza)

```
OdontoVision/
├── .htaccess                    # Roteamento local (referência)
├── index.html                   # Dev (aponta para /src/main.jsx)
├── router.php                   # Servidor PHP local para /api
├── schema.sql                   # Schema do banco
├── package.json, package-lock.json
├── vite.config.js, tailwind.config.js, postcss.config.js
├── DEPLOY_HOSTINGER.md          # Deploy no Hostinger
├── OdontoVision_Arquitetura.md  # Documento de arquitetura
├── CHRONICO_E_CHECKLIST.md      # Este arquivo
├── Melhorias.md                 # Lista de melhorias já implementadas (histórico)
├── README.md                    # Configuração e desenvolvimento local
│
├── api/
│   ├── index.php
│   ├── config/config.php
│   ├── middleware/AuthMiddleware.php
│   ├── controllers/            # Auth, Usuario, Paciente, Atendimento, Odontograma, Pagamento, Parcela, Inadimplente, Relatorio
│   ├── models/                 # Database, Usuario, Paciente, Atendimento, Odontograma, Pagamento, Parcela
│   ├── routes/Router.php
│   ├── utils/CpfHelper.php
│   ├── scripts/                # README (uso de scripts/gerar-sql-usuarios.cjs)
│   └── vendor/                 # firebase/php-jwt
│
├── public_html/                # Conteúdo para enviar ao Hostinger
│   ├── .htaccess               # Sem <Location>; RewriteRule para api/config
│   ├── index.html              # Cópia do build
│   └── assets/                 # JS/CSS do build
│
├── scripts/                    # Úteis para upgrades (novos usuários)
│   ├── gerar-sql-usuarios.cjs  # Gera SQL com hashes bcrypt
│   ├── usuarios_odontovision.sql
│   └── README.md
│
├── src/                        # Código-fonte React
├── dist/                       # Saída do npm run build (gerada)
├── node_modules/              # Dependências npm
│
└── _rollback_antes_melhorias/  # Backup pré-melhorias (útil para rollback em upgrades)
    ├── README_ROLLBACK.md
    └── cópias de arquivos alterados
```

---

## 4. Próximos passos

- Você enviará um **MD com melhorias** a serem implantadas; o desenvolvimento seguirá a partir desse documento.
- Manter **scripts/** e **_rollback_antes_melhorias/** para futuros upgrades e rollback.
- Em novos deploys, continuar usando **public_html/.htaccess** e o conteúdo de **public_html/** conforme `DEPLOY_HOSTINGER.md`.

---

*BentoSystems · OdontoVision — Crônico e checklist vs arquitetura*
