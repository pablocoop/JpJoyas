<?php

use App\Http\Controllers\BlogPostController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InfoContentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TrixUploadController;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

/*
| Las tareas de mantenimiento (migraciones, cachés, enlaces simbólicos) no se
| exponen como rutas web: se ejecutan por línea de comandos, por cron o en las
| tareas de despliegue.
*/

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Gestión de contenido: solo el administrador.
Route::middleware(['auth', 'admin'])->group(function () {
    Route::resource('blog', BlogPostController::class)->except(['index', 'show']);

    Route::post('/trix-upload', [TrixUploadController::class, 'upload'])->name('trix.upload');

    Route::get('/contenido/{section}/editar', [InfoContentController::class, 'edit'])
        ->name('info.edit');
    Route::post('/contenido/{section}/actualizar', [InfoContentController::class, 'update'])
        ->name('info.update');

    Route::get('/clear-cache', function () {
        Artisan::call('view:clear');
        Artisan::call('config:clear');
        Artisan::call('route:clear');
        Artisan::call('cache:clear');

        return 'Cachés limpiados.';
    })->name('admin.clear-cache');
});

// Rutas públicas del blog. Se registran después de las de gestión para que
// "blog/create" no sea interpretado como el identificador de un post.
Route::resource('blog', BlogPostController::class)->only(['index', 'show']);

require __DIR__.'/auth.php';
