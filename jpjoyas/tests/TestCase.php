<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Las pruebas de PHP no dependen de que la SPA esté compilada
        // (public/build): las etiquetas de Vite se reemplazan por vacías.
        $this->withoutVite();
    }
}
