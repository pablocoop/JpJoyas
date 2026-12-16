<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\BlogPostController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\MeController;
use Illuminate\Support\Facades\Route;

/*
| API JSON de la SPA. Comparte dominio con el sitio: la autenticación usa la
| sesión de Laravel (Sanctum en modo SPA) y las rutas de cuenta de Fortify.
*/

Route::middleware('throttle:api')->group(function () {
    Route::get('/me', [MeController::class, 'show'])->name('api.me');
    Route::delete('/me', [MeController::class, 'destroy'])->middleware('auth:sanctum')->name('api.me.destroy');

    Route::get('/content', [ContentController::class, 'show'])->name('api.content');

    Route::get('/blog', [BlogPostController::class, 'index'])->name('api.blog.index');
    Route::get('/blog/{post:slug}', [BlogPostController::class, 'show'])->name('api.blog.show');
});

Route::prefix('admin')
    ->name('api.admin.')
    ->middleware(['auth:sanctum', 'admin', 'admin.2fa', 'throttle:admin'])
    ->group(function () {
        // {section} se resuelve al enum ContentSection: otros valores responden 404.
        Route::put('/content/{section}', [Admin\ContentController::class, 'update'])->name('content.update');

        Route::apiResource('blog', Admin\BlogPostController::class)->parameters(['blog' => 'post']);

        Route::post('/uploads/images', [Admin\ImageUploadController::class, 'store'])
            ->middleware('throttle:uploads')
            ->name('uploads.images');

        Route::get('/activity', [Admin\ActivityController::class, 'index'])->name('activity.index');
    });
