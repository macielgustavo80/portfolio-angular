<?php


$host = 'localhost';
$db = 'dwii_db';
$user = 'dwii_user';
$pass = getenv('DB_PASSWORD');
$charset = 'utf8mb4';

$dsn = "mysql:host=$host; dbname=$db; charset=$charset";

$opcoes = [
    PDO::ATTR_ERRMODE => PDO:: ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO:: FETCH_ASSOC,
];

$pdo = new PDO($dsn, $user, $pass, $opcoes);
