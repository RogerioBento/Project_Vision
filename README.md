# OdontoVision — BentoSystems

Sistema de gestão de consultório odontológico (React + PHP + MySQL).

## Pré-requisitos

- Node.js 18+
- PHP 8.1+ com extensões: pdo_mysql, json, mbstring
- MySQL 8.x
- Composer (para a API PHP)

## Configuração

### 1. Banco de dados

Crie o banco e importe o schema:

```bash
mysql -u root -p nome_do_banco < schema.sql
```

Se `api/config/config.php` não existir, copie `api/config/config.example.php` para `api/config/config.php`. Ajuste as constantes `DB_*` e as URLs com as credenciais do seu ambiente.

### 2. API PHP

A pasta `api/vendor` já inclui a biblioteca **firebase/php-jwt** (cópia manual). Não é necessário ter o Composer instalado para rodar a API.

Se preferir usar o Composer no futuro (para atualizar o JWT ou adicionar outras dependências), instale o Composer em [getcomposer.org](https://getcomposer.org/download/) e, na pasta `api/`, execute:

```bash
cd api
composer install --no-dev
```

### 3. Frontend

Na raiz do projeto:

```bash
npm install
```

### 4. Senhas dos usuários padrão

O `schema.sql` insere um usuário ADMIN e um DENTISTA. Se os hashes não conferirem com as senhas desejadas (`admin123` e `dentist123`), gere novos hashes em PHP e atualize:

```php
// Em um script PHP ou no tinker:
echo password_hash('admin123', PASSWORD_BCRYPT, ['cost' => 12]);
// Depois: UPDATE usuarios SET senha = '...' WHERE email = 'admin@consultorio.com';
```

## Desenvolvimento local

### Opção A: Proxy do Vite para a API

1. Inicie o servidor PHP na pasta raiz (para que `/api` seja tratado):

   ```bash
   php -S localhost:8080 -t . router.php
   ```

   Ou use um servidor Apache/XAMPP apontando para a pasta do projeto.

2. Em outro terminal, inicie o Vite:

   ```bash
   npm run dev
   ```

   Acesse `http://localhost:5173`. O Vite está configurado para fazer proxy de `/api` para `http://localhost:8080`. Se o PHP estiver em outra porta, altere `vite.config.js` (server.proxy).

### Opção B: PHP na raiz com roteamento

Crie um `router.php` na raiz:

```php
<?php
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($uri === '/api' || strpos($uri, '/api/') === 0) {
    $_GET['route'] = substr($uri, 5) ?: '';
    require __DIR__ . '/api/index.php';
    return true;
}
if (file_exists(__DIR__ . $uri)) {
    return false;
}
require __DIR__ . '/index.html';
return true;
```

Depois:

```bash
php -S localhost:5173 router.php
```

Assim frontend e API ficam no mesmo host/porta (o Vite não é usado nesse caso; use o build estático ou sirva os arquivos do `src` por outra ferramenta).

### Recomendação rápida

- **Só frontend:** `npm run dev` — as chamadas à API falharão até haver um backend na URL configurada no proxy.
- **Frontend + API:** use um servidor que sirva a pasta do projeto e trate `/api/*` com `api/index.php` (Apache/Nginx ou o `router.php` acima com `php -S`).

## Build para produção

```bash
npm run build
```

A saída fica em `dist/` (index.html + assets). No Hostinger, envie o conteúdo de `dist/` para `public_html/`, a pasta `api/` para `public_html/api/` e o `.htaccess` para `public_html/.htaccess`. Ajuste `api/config/config.php` com o domínio e o banco de produção.

## Módulos implementados

- **Auth:** login (JWT), logout, GET /auth/me, AuthContext, PrivateRoute, tela de Login.
- **Layout:** Sidebar (menu por cargo), Layout com Outlet, Dashboard placeholder.
- Demais módulos: rotas placeholder (Pacientes, Atendimentos, Agenda, etc.).

Ordem de implementação prevista: Auth → Layout/Sidebar → Pacientes → Atendimentos → Agenda → Odontograma → Pagamentos → Inadimplentes → Dashboard → Relatórios → Usuários.
