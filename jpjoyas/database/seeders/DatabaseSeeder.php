<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Contenido base del sitio. Los usuarios y publicaciones de ejemplo solo
     * se crean en entornos locales y de pruebas.
     */
    public function run(): void
    {
        $this->call(InfoContentSeeder::class);

        if (app()->environment(['local', 'testing', 'e2e'])) {
            $this->call(DemoSeeder::class);
        }
    }
}
