<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SpaRoutingTest extends TestCase
{
    use RefreshDatabase;

    public function test_known_pages_render_the_spa(): void
    {
        foreach (['/', '/blog', '/blog/una-publicacion', '/login', '/register', '/profile', '/admin', '/admin/blog/nuevo', '/reset-password/abc'] as $uri) {
            $this->get($uri)->assertOk()->assertSee('<div id="root"></div>', false);
        }
    }

    public function test_unknown_pages_render_the_spa_with_404_status(): void
    {
        $this->get('/no-existe')->assertNotFound()->assertSee('<div id="root"></div>', false);
    }

    public function test_former_maintenance_routes_are_gone_and_do_nothing(): void
    {
        User::factory()->count(2)->create();

        foreach (['/run-migrations', '/artisan-cache-clear', '/log-test', '/crear-symlink', '/clear-cache', '/trix-upload'] as $uri) {
            $this->get($uri)->assertNotFound();
        }

        $this->post('/trix-upload')->assertStatus(405); // ninguna ruta acepta POST ahí
        $this->assertDatabaseCount('users', 2);
    }

    public function test_unknown_api_routes_return_json_404(): void
    {
        $this->getJson('/api/no-existe')->assertNotFound()->assertJsonStructure(['message']);
        $this->get('/api/no-existe')->assertNotFound()->assertHeader('content-type', 'application/json');
    }

    public function test_numeric_blog_urls_redirect_permanently_to_the_slug(): void
    {
        $post = BlogPost::factory()->create(['title' => 'Anillos de plata']);

        $this->get("/blog/{$post->id}")->assertStatus(301)->assertRedirect('/blog/anillos-de-plata');
        $this->get('/blog/999999')->assertNotFound();
    }

    public function test_security_headers_are_sent(): void
    {
        $response = $this->get('/');

        $response->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        $csp = $response->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("default-src 'self'", $csp);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $this->assertMatchesRegularExpression("/script-src 'self' 'nonce-[^']+'/", $csp);
        $this->assertStringNotContainsString("'unsafe-inline'", explode('; ', $csp)[1]);
    }

    public function test_hsts_is_sent_over_https(): void
    {
        $this->get('https://localhost/')->assertHeader('Strict-Transport-Security');
    }
}
