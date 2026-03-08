<?php

/**
 * Valida CPF (11 dígitos, algoritmo dos dígitos verificadores).
 * Retorna true apenas se tiver 11 dígitos e os dois dígitos verificadores estiverem corretos.
 */
class CpfHelper
{
    public static function validar(string $cpf): bool
    {
        $digits = preg_replace('/\D/', '', $cpf);
        if (strlen($digits) !== 11) {
            return false;
        }
        if (preg_match('/^(\d)\1{10}$/', $digits)) {
            return false;
        }
        $sum = 0;
        for ($i = 0; $i < 9; $i++) {
            $sum += (int) $digits[$i] * (10 - $i);
        }
        $rest = $sum % 11;
        $d1 = $rest < 2 ? 0 : 11 - $rest;
        if ((int) $digits[9] !== $d1) {
            return false;
        }
        $sum = 0;
        for ($i = 0; $i < 10; $i++) {
            $sum += (int) $digits[$i] * (11 - $i);
        }
        $rest = $sum % 11;
        $d2 = $rest < 2 ? 0 : 11 - $rest;
        return (int) $digits[10] === $d2;
    }
}
