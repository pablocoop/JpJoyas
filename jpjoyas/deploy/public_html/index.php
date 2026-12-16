<?php

/*
| Front controller de producción.
|
| En el hosting la aplicación vive en /home1/jpjoyas/laravel y la raíz web del
| dominio es /home1/jpjoyas/public_html (no se puede cambiar en un cPanel
| compartido). Este archivo reemplaza a public/index.php en public_html y
| apunta a la aplicación en ../laravel. Lo copian las tareas de despliegue.
*/

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$appPath = __DIR__.'/../laravel';

if (file_exists($maintenance = $appPath.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $appPath.'/vendor/autoload.php';

/** @var Application $app */
$app = require_once $appPath.'/bootstrap/app.php';

// public_path() debe apuntar a public_html: ahí están build/ (Vite) y storage.
$app->usePublicPath(__DIR__);

$app->handleRequest(Request::capture());
