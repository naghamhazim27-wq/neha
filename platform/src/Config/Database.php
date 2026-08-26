<?php

namespace App\Config;

use PDO;

final class Database
{
    private static ?PDO $connection = null;

    public static function connection(): PDO
    {
        if (self::$connection === null) {
            $host = getenv('SROP_DB_HOST') ?: '127.0.0.1';
            $name = getenv('SROP_DB_NAME') ?: 'smart_restaurant';
            $user = getenv('SROP_DB_USER') ?: 'srop';
            $pass = getenv('SROP_DB_PASS') ?: 'srop_dev';

            self::$connection = new PDO(
                "mysql:host={$host};dbname={$name};charset=utf8mb4",
                $user,
                $pass,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
        }

        return self::$connection;
    }
}
