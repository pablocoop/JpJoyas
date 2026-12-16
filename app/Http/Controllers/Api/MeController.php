<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class MeController extends Controller
{
    /**
     * Usuario con sesión activa, o null para visitantes.
     *
     * @response array{user: UserResource|null}
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json(['user' => $user ? new UserResource($user) : null]);
    }

    /**
     * Elimina la cuenta del usuario (requiere su contraseña).
     */
    public function destroy(Request $request): Response
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        if ($user->is_admin) {
            abort(422, 'La cuenta de administración no se puede eliminar desde el sitio.');
        }

        Auth::guard('web')->logout();
        $user->delete();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->noContent();
    }
}
