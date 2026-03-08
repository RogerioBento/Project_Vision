<?php
// ================================================
// CONFIGURAÇÃO BENTOSYSTEMS · ODONTOVISION
// Copie este arquivo para config.php e preencha com os dados do seu ambiente.
// ================================================

define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'nome_do_banco');
define('DB_USER', 'usuario_mysql');
define('DB_PASS', 'senha_mysql');

define('JWT_SECRET', 'uma_chave_secreta_longa_e_aleatoria_para_jwt');
define('JWT_EXPIRATION', 86400); // 24 horas em segundos

define('APP_URL', 'https://seu-dominio.com');
define('API_URL', 'https://seu-dominio.com/api');

define('DEBUG', false); // true apenas em desenvolvimento
date_default_timezone_set('America/Sao_Paulo');
