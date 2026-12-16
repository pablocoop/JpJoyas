<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Entrega la SPA de React. Las rutas que la SPA conoce responden 200; el resto
 * responde 404 con la misma SPA (que muestra "Página no encontrada"), para que
 * buscadores y monitoreo vean el estado correcto.
 */
class SpaController extends Controller
{
    /** Patrones de las rutas de la SPA (ver resources/js/app/router.tsx). */
    private const ROUTES = [
        '#^/$#',
        '#^/blog$#',
        '#^/blog/[^/]+$#',
        '#^/(login|register|forgot-password|profile|dashboard)$#',
        '#^/reset-password/[^/]+$#',
        '#^/contenido/[^/]+/editar$#',
        '#^/admin(/.*)?$#',
    ];

    public function __invoke(Request $request): Response
    {
        if ($request->is('api/*', 'sanctum/*')) {
            abort(404);
        }

        $path = '/'.ltrim($request->path(), '/');
        $known = collect(self::ROUTES)->contains(fn (string $pattern) => preg_match($pattern, $path) === 1);

        return response()->view('app', [], $known ? 200 : 404);
    }
}
