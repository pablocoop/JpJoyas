<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * El administrador solo puede usar el dashboard con la verificación en dos
 * pasos confirmada. La respuesta incluye un código para que la SPA lo lleve a
 * configurarla.
 */
class EnsureAdminHasTwoFactor
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->hasEnabledTwoFactorAuthentication()) {
            return response()->json([
                'message' => 'Activa la verificación en dos pasos para usar el dashboard.',
                'code' => 'two_factor_required',
            ], 403);
        }

        return $next($request);
    }
}
