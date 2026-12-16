<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title ?? 'JP Joyas · Joyería online de Villarrica' }}</title>
        <meta name="description" content="{{ $description ?? 'Joyas de plata hechas a mano en Villarrica, directo del fabricante.' }}">
        <meta property="og:site_name" content="JP Joyas">
        <meta property="og:type" content="website">
        <meta property="og:title" content="{{ $title ?? 'JP Joyas' }}">
        <meta property="og:description" content="{{ $description ?? 'Joyería online de Villarrica.' }}">
        <meta property="og:image" content="{{ asset('images/home.jpg') }}">
        <link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/main.tsx'])

        @if (config('services.google_analytics.id'))
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ config('services.google_analytics.id') }}" nonce="{{ Vite::cspNonce() }}"></script>
            <script nonce="{{ Vite::cspNonce() }}">
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', @json(config('services.google_analytics.id')));
            </script>
        @endif
    </head>
    <body>
        <div id="root"></div>
        <noscript>
            <p style="color:#fff;padding:1rem;text-align:center">JP Joyas necesita JavaScript activado para mostrarse correctamente.</p>
        </noscript>
    </body>
</html>
