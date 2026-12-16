<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Datos de ejemplo para desarrollo y pruebas end-to-end. Nunca en producción.
 *
 * Cuentas (contraseña "password"):
 *  - admin@jpjoyas.test   administrador, con verificación en dos pasos.
 *                         Secreto TOTP: DEMO_TOTP_SECRET (constante de esta clase).
 *  - cliente@jpjoyas.test cliente.
 */
class DemoSeeder extends Seeder
{
    /** Secreto TOTP fijo del admin de ejemplo (base32). Solo para entornos locales y de prueba. */
    public const DEMO_TOTP_SECRET = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';

    public const PASSWORD = 'password';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing', 'e2e'])) {
            throw new RuntimeException('DemoSeeder solo se ejecuta en entornos locales o de prueba.');
        }

        $admin = User::query()->updateOrCreate(['email' => 'admin@jpjoyas.test'], [
            'name' => 'JP Joyas',
            'username' => 'admin',
            'password' => Hash::make(self::PASSWORD),
        ]);
        $admin->forceFill([
            'is_admin' => true,
            'email_verified_at' => now(),
            'two_factor_secret' => encrypt(self::DEMO_TOTP_SECRET),
            'two_factor_recovery_codes' => encrypt(json_encode(['demo-recovery-1', 'demo-recovery-2'])),
            'two_factor_confirmed_at' => now(),
        ])->save();

        User::query()->updateOrCreate(['email' => 'cliente@jpjoyas.test'], [
            'name' => 'Cliente de prueba',
            'username' => 'cliente',
            'password' => Hash::make(self::PASSWORD),
        ])->forceFill(['email_verified_at' => now()])->save();

        $posts = [
            ['Cómo cuidar tus joyas de plata', '<p>La plata se oscurece con la humedad y el contacto con perfumes. Guárdala en una bolsa cerrada y límpiala con un paño suave.</p><h2>Limpieza en casa</h2><p>Agua tibia, jabón neutro y un cepillo suave bastan para la mayoría de las piezas.</p>'],
            ['Plata 950 y plata 925', '<p>La plata 950 tiene mayor pureza que la 925. Ambas son plata de ley; la diferencia está en la aleación que les da dureza.</p>'],
            ['Regalos personalizados', '<p>Un nombre grabado o la gema favorita convierten una joya en un recuerdo único.</p>'],
        ];

        foreach ($posts as $i => [$title, $html]) {
            $post = BlogPost::query()->firstOrNew(['slug' => Str::slug($title)]);
            $post->fill(['title' => $title, 'user_id' => $admin->id]);
            $post->content_html = $html;
            $post->created_at = now()->subDays(count($posts) - $i);
            $post->save();
        }
    }
}
