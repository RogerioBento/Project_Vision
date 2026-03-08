<?php
/**
 * Autoload manual para firebase/php-jwt (sem Composer).
 * Inclua este arquivo em vez de vendor/autoload.php do Composer.
 */
$jwtDir = __DIR__ . '/firebase/php-jwt/src';
require_once $jwtDir . '/JWTExceptionWithPayloadInterface.php';
require_once $jwtDir . '/SignatureInvalidException.php';
require_once $jwtDir . '/ExpiredException.php';
require_once $jwtDir . '/BeforeValidException.php';
require_once $jwtDir . '/Key.php';
require_once $jwtDir . '/JWT.php';
