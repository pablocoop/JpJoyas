<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RouteSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function user(bool $admin = false): User
    {
        return User::factory()->create(['is_admin' => $admin]);
    }

    public function test_maintenance_routes_do_not_exist(): void
    {
        foreach (['/run-migrations', '/artisan-cache-clear', '/log-test', '/crear-symlink'] as $uri) {
            $this->get($uri)->assertNotFound();
        }
    }

    public function test_guest_cannot_create_blog_posts(): void
    {
        $this->get('/blog/create')->assertRedirect('/login');
        $this->post('/blog', ['title' => 'x', 'body' => 'y'])->assertRedirect('/login');
        $this->assertDatabaseCount('blog_posts', 0);
    }

    public function test_regular_user_cannot_create_blog_posts_or_upload(): void
    {
        Storage::fake('public');
        $user = $this->user();

        $this->actingAs($user)->get('/blog/create')->assertForbidden();
        $this->actingAs($user)->post('/blog', ['title' => 'x', 'body' => 'y'])->assertForbidden();
        $this->actingAs($user)
            ->post('/trix-upload', ['attachment' => UploadedFile::fake()->image('a.jpg')])
            ->assertForbidden();

        $this->assertDatabaseCount('blog_posts', 0);
        $this->assertEmpty(Storage::disk('public')->allFiles());
    }

    public function test_admin_upload_only_accepts_images(): void
    {
        Storage::fake('public');
        $admin = $this->user(admin: true);

        $this->actingAs($admin)
            ->post('/trix-upload', ['attachment' => UploadedFile::fake()->create('shell.php', 1, 'text/x-php')])
            ->assertSessionHasErrors('attachment');

        $this->actingAs($admin)
            ->post('/trix-upload', ['attachment' => UploadedFile::fake()->image('big.jpg')->size(6000)])
            ->assertSessionHasErrors('attachment');

        $this->actingAs($admin)
            ->post('/trix-upload', ['attachment' => UploadedFile::fake()->image('ok.jpg')])
            ->assertOk()
            ->assertJsonStructure(['url']);
    }

    public function test_clear_cache_requires_admin(): void
    {
        $this->get('/clear-cache')->assertRedirect('/login');
        $this->actingAs($this->user())->get('/clear-cache')->assertForbidden();
    }

    public function test_public_blog_routes_remain_available(): void
    {
        $this->get('/blog')->assertOk();
    }
}
