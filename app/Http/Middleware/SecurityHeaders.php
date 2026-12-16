<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cabeceras de seguridad para todas las respuestas.
 *
 * La política de contenido (CSP) solo permite scripts propios (con nonce) y
 * los de Google Analytics. En desarrollo agrega el servidor de Vite.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        Vite::useCspNonce();

        $response = $next($request);

        $headers = $response->headers;
        $headers->set('X-Content-Type-Options', 'nosniff');
        $headers->set('X-Frame-Options', 'DENY');
        $headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

        if ($request->isSecure()) {
            $headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        if (! $headers->has('Content-Security-Policy') && ! $this->isApiDocs($request)) {
            $headers->set('Content-Security-Policy', $this->contentSecurityPolicy());
        }

        return $response;
    }

    private function contentSecurityPolicy(): string
    {
        $nonce = Vite::cspNonce();
        $analytics = 'https://www.googletagmanager.com';
        $analyticsData = 'https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';
        $devServer = $this->viteDevServer();

        $policy = [
            'default-src' => "'self'",
            'script-src' => trim("'self' 'nonce-{$nonce}' {$analytics} {$devServer}"),
            'style-src' => trim("'self' 'unsafe-inline' {$devServer}"),
            'img-src' => "'self' data: blob: https:",
            'font-src' => trim("'self' data: {$devServer}"),
            'media-src' => "'self' https:",
            'connect-src' => trim("'self' {$analyticsData} {$devServer} ".($devServer ? str_replace(['http://', 'https://'], ['ws://', 'wss://'], $devServer) : '')),
            'frame-ancestors' => "'none'",
            'base-uri' => "'self'",
            'form-action' => "'self'",
            'object-src' => "'none'",
        ];

        return collect($policy)->map(fn ($value, $key) => "{$key} {$value}")->implode('; ');
    }

    /** URL del servidor de Vite si está corriendo (archivo public/hot). */
    private function viteDevServer(): string
    {
        $hot = public_path('hot');

        return is_file($hot) ? rtrim(trim((string) file_get_contents($hot)), '/') : '';
    }

    private function isApiDocs(Request $request): bool
    {
        return $request->is('docs/api*');
    }
}
