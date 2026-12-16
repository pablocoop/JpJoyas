<?php

use App\Http\Controllers\LegacyBlogRedirectController;
use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

/*
| El sitio es una SPA de React: Laravel entrega la misma vista (app.blade.php)
| para todas las páginas y la SPA decide qué mostrar. Las cuentas usan las
| rutas de Fortify y los datos, la API (routes/api.php).
|
| Las tareas de mantenimiento (migraciones, cachés, enlaces simbólicos) no se
| exponen como rutas web: se ejecutan por línea de comandos, cron o en las
| tareas de despliegue.
*/

// Direcciones antiguas del blog (/blog/16) → dirección con slug.
Route::get('/blog/{id}', LegacyBlogRedirectController::class)->whereNumber('id');

// Enlace de los correos de recuperación de contraseña.
Route::get('/reset-password/{token}', SpaController::class)->name('password.reset');

Route::fallback(SpaController::class);
