# Deploy no Hostinger — OdontoVision

Siga estes passos para colocar o projeto no Hostinger e testar direto lá.

---

## IMPORTANTE — Evitar 403 e tela em branco

- O **index.html** que fica em `public_html` **tem que ser o gerado pelo build** (`dist/index.html`), **não** o da raiz do projeto.
- O da raiz aponta para `/src/main.jsx` (desenvolvimento). O do **dist** aponta para `/assets/index-xxxxx.js` (produção).
- Em `public_html` **não** devem ficar: `node_modules`, `src`, `dist`, `package.json`, `vite.config.js`, etc. Só: `.htaccess`, `index.html` (do dist), `assets/` e `api/`.

---

## 1. Banco de dados no Hostinger

1. No painel Hostinger: **Bancos de Dados MySQL** → criar banco (ou usar o existente).
2. Anote: **nome do banco**, **usuário**, **senha** (geralmente `localhost` como host).
3. Abra o **phpMyAdmin** do plano e importe o arquivo **`schema.sql`** da raiz do projeto.
4. Confira se a tabela `usuarios` existe e se há os usuários padrão (admin e dentista).

Se as credenciais do seu banco forem **diferentes** das do `api/config/config.php`, edite esse arquivo (DB_NAME, DB_USER, DB_PASS) antes de subir a pasta `api`.

---

## 2. Build do frontend (na sua máquina)

Na raiz do projeto:

```bash
npm install
npm run build
```

Isso gera a pasta **`dist/`** com:

- `index.html`
- `assets/` (arquivos .js e .css com hash no nome)

---

## 3. Estrutura no Hostinger (public_html)

No servidor, a raiz do site é **`public_html`**. A estrutura deve ficar assim:

```
public_html/
├── .htaccess          ← da raiz do projeto
├── index.html         ← de dist/
├── assets/            ← pasta inteira de dist/assets/
└── api/               ← pasta inteira api/ do projeto
    ├── index.php
    ├── config/
    │   └── config.php
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    └── vendor/
```

Ou seja:

- Conteúdo de **`dist/`** (index.html + pasta assets) → dentro de **public_html/**
- Pasta **`api/`** do projeto → em **public_html/api/**
- Arquivo **`.htaccess`** da raiz do projeto → em **public_html/.htaccess**

---

## 4. Upload (FTP / Gerenciador de Arquivos)

**Opção A — FileZilla ou outro FTP**

1. Conectar ao FTP do Hostinger (host, usuário e senha do plano).
2. Ir na pasta remota **`public_html`**.
3. Enviar:
   - **`.htaccess`** (raiz do projeto) → para `public_html/.htaccess`
   - **`index.html`** (de `dist/`) → para `public_html/index.html`
   - **pasta `assets`** (de `dist/assets/`) → para `public_html/assets/`
   - **pasta `api`** (inteira) → para `public_html/api/`

**Opção B — Gerenciador de Arquivos do Hostinger**

1. Compactar na sua máquina:
   - conteúdo de `dist/` (index.html + assets) + `.htaccess` + pasta `api/`
2. Enviar o ZIP para `public_html`, extrair e organizar para ficar como acima.

---

## 5. Conferir config e domínio

- Se o seu domínio no Hostinger for **diferente** de `https://khaki-mosquito-939437.hostingersite.com`, edite:
  - **`api/config/config.php`**: `APP_URL` e `API_URL` com a URL do seu site (ex: `https://seusite.com`, `https://seusite.com/api`).
  - **`.htaccess`**: na linha `Access-Control-Allow-Origin`, coloque a URL do seu site (ex: `https://seusite.com`).

---

## 6. Testar

1. Acessar no navegador: **https://khaki-mosquito-939437.hostingersite.com** (ou seu domínio).
2. Deve abrir a tela de **Login**.
3. Logar com um dos usuários do schema, por exemplo:
   - **admin@consultorio.com** / **admin123**
   - **dentistabianca@consultorio.com** / **dentist123**

Se o schema usar outros hashes de senha, ajuste no banco ou troque a senha pelo painel/script.

---

## Resumo rápido

| Onde está no projeto | Para onde vai no Hostinger |
|---------------------|----------------------------|
| `.htaccess` (raiz)  | `public_html/.htaccess`    |
| `dist/index.html`   | `public_html/index.html`   |
| `dist/assets/*`     | `public_html/assets/`      |
| pasta `api/`        | `public_html/api/`         |

Depois do primeiro deploy, para atualizar: gerar de novo `npm run build`, subir de novo o conteúdo de `dist/` e, se mudou algo em PHP, subir de novo a pasta `api/`.

---

## Se der 403 ou tela em branco

1. **Use o .htaccess de public_html (evita 403)**  
   O `public_html/.htaccess` do projeto **não usa** `<Location "/api/config">` (em alguns planos Hostinger isso gera 403 na raiz). O bloqueio de `api/config` é feito com `RewriteRule ^api/config/ - [F,L]`. Envie **`public_html/.htaccess`** para `public_html/.htaccess` no servidor.

2. **Confirme o index.html**  
   Abra o arquivo `public_html/index.html` no servidor. Dentro dele deve ter algo como:
   ```html
   <script type="module" src="/assets/index-XXXXXXXX.js"></script>
   ```
   Se tiver `/src/main.jsx`, é o index de desenvolvimento. Substitua pelo `dist/index.html` gerado após `npm run build`.

3. **Suba o .htaccess atualizado**  
   Use o arquivo **`public_html/.htaccess`** do projeto (não o da raiz). Ele evita 403 ao não usar `<Location>`.

4. **Permissões**  
   Pastas: **755**. Arquivos: **644**. No gerenciador da Hostinger, use “Permissões” / “Alterar permissões” se precisar.

5. **Limpe o que não é produção**  
   Apague de `public_html` (se existirem): `node_modules`, `src`, `dist`, `package.json`, `package-lock.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `router.php`, `schema.sql`, `*.md`. Deixe só: `.htaccess`, `index.html`, `assets/`, `api/`.
