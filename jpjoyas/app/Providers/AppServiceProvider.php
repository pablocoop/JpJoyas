<?php

namespace App\Providers;

use App\Support\HtmlSanitizer;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(HtmlSanitizer::class);
    }

    public function boot(): void
    {
        $this->configureRateLimiting();

        // El enlace del correo abre la pantalla de la SPA con el correo prellenado.
        ResetPassword::createUrlUsing(
            fn ($user, string $token) => url('/reset-password/'.$token).'?email='.urlencode($user->getEmailForPasswordReset()),
        );
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(120)->by($request->user()?->id ?: $request->ip()));

        RateLimiter::for('admin', fn (Request $request) => Limit::perMinute(120)->by((string) $request->user()?->id));

        RateLimiter::for('uploads', fn (Request $request) => Limit::perMinute(30)->by((string) $request->user()?->id));
    }
}
