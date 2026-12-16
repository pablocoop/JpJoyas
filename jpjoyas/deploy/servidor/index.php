<?php

/*
| Front controller de producción.
|
| En el hosting la aplicación vive fuera de la web (~/laravel o ~/laravel-react)
| y la raíz web es otra carpeta (~/public_html o ~/react.jpjoyas.cl). Este
| archivo reemplaza a public/index.php en la raíz web. Lo copia
| deploy/servidor/desplegar.sh, que reemplaza la línea de $appPath por la ruta
| absoluta de la aplicación del entorno.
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
