<?php
namespace Firebase\JWT;

interface JWTExceptionWithPayloadInterface
{
    /**
     * @return object
     */
    public function getPayload(): object;

    /**
     * @param object $payload
     * @return void
     */
    public function setPayload(object $payload): void;
}
