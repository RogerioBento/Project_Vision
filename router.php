<?php
// Roteador para servidor PHP built-in: /api/* -> api/index.php, resto -> index.html
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($uri === '/api' || strpos($uri, '/api/') === 0) {
    $_GET['route'] = trim(substr($uri, 5), '/') ?: '';
    require __DIR__ . '/api/index.php';
    return true;
}
if (file_exists(__DIR__ . $uri) && $uri !== '/') {
    return false;
}
// SPA: enviar index.html para qualquer outra rota
header('Content-Type: text/html; charset=utf-8');
readfile(__DIR__ . '/index.html');
return true;
