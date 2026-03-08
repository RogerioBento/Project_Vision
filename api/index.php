<?php

// CORS headers (em produção o .htaccess define Allow-Origin; aqui para dev com PHP built-in)
if (isset($_SERVER['HTTP_ORIGIN'])) {
    $allowed = ['http://localhost:5173', 'http://127.0.0.1:5173'];
    if (in_array($_SERVER['HTTP_ORIGIN'], $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
    }
}
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Authorization, Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/models/Database.php';
require_once __DIR__ . '/models/Usuario.php';
require_once __DIR__ . '/routes/Router.php';

$router = new Router();
$router->run();
