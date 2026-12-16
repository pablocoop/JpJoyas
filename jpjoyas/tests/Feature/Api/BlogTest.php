<?php

namespace Tests\Feature\Api;

use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BlogTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->withTwoFactor()->create();
    }

    public function test_posts_are_listed_newest_first_with_excerpt_and_cover(): void
    {
        BlogPost::factory()->create(['title' => 'Antigua', 'created_at' => now()->subDay()]);
        $new = BlogPost::factory()->create(['title' => 'Nueva']);
        $new->content_html = '<p>Texto <strong>destacado</strong></p><img src="/storage/content-images/a.jpg" alt="">';
        $new->save();

        $this->getJson('/api/blog')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Nueva')
            ->assertJsonPath('data.0.slug', 'nueva')
            ->assertJsonPath('data.0.excerpt', 'Texto destacado')
            ->assertJsonPath('data.0.cover_image_url', '/storage/content-images/a.jpg')
            ->assertJsonPath('data.1.title', 'Antigua')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonMissingPath('data.0.html');
    }

    public function test_a_post_is_shown_by_slug(): void
    {
        $post = BlogPost::factory()->create(['title' => 'Plata 950']);

        $this->getJson('/api/blog/plata-950')
            ->assertOk()
            ->assertJsonPath('data.id', $post->id)
            ->assertJsonPath('data.html', $post->html());
        $this->getJson('/api/blog/no-existe')->assertNotFound();
    }

    public function test_legacy_trix_posts_are_still_readable(): void
    {
        $post = BlogPost::factory()->create(['title' => 'Antigua', 'content_html' => null]);
        $post->body = '<div>Texto escrito con <strong>Trix</strong><br>'
            .'<rich-text-attachment content-type="image" url="https://jpjoyas.cl/storage/trix-images/foto.jpg" width="1080" height="1080"></rich-text-attachment></div>';
        $post->save();

        $response = $this->getJson('/api/blog/antigua')->assertOk();

        $html = $response->json('data.html');
        $this->assertStringContainsString('<strong>Trix</strong>', $html);
        $this->assertStringContainsString('<img src="https://jpjoyas.cl/storage/trix-images/foto.jpg"', $html);
        $this->assertStringNotContainsString('rich-text-attachment', $html);
        $this->assertSame('https://jpjoyas.cl/storage/trix-images/foto.jpg', $this->getJson('/api/blog')->json('data.0.cover_image_url'));
    }

    public function test_slugs_are_unique_and_stable(): void
    {
        $admin = $this->admin();

        $first = $this->actingAs($admin)->postJson('/api/admin/blog', ['title' => 'Aros', 'html' => '<p>uno</p>'])->assertCreated();
        $second = $this->actingAs($admin)->postJson('/api/admin/blog', ['title' => 'Aros', 'html' => '<p>dos</p>'])->assertCreated();

        $this->assertSame('aros', $first->json('data.slug'));
        $this->assertSame('aros-2', $second->json('data.slug'));

        $this->actingAs($admin)
            ->putJson('/api/admin/blog/'.$first->json('data.id'), ['title' => 'Aros de plata', 'html' => '<p>uno</p>'])
            ->assertOk()
            ->assertJsonPath('data.slug', 'aros')
            ->assertJsonPath('data.title', 'Aros de plata');
    }

    public function test_admin_content_is_sanitized_and_validated(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->postJson('/api/admin/blog', ['title' => 'X', 'html' => '<p>Hola</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>'])
            ->assertCreated()
            ->assertJsonPath('data.html', '<p>Hola</p><a rel="noopener noreferrer">x</a>');

        $this->actingAs($admin)->postJson('/api/admin/blog', ['title' => '', 'html' => ''])
            ->assertJsonValidationErrors(['title', 'html']);
        $this->actingAs($admin)->postJson('/api/admin/blog', ['title' => 'Vacío', 'html' => '<script>x</script>'])
            ->assertJsonValidationErrors('html');
    }

    public function test_admin_can_delete_posts_and_their_images(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('content-images/foto.jpg', 'x');
        $post = BlogPost::factory()->create();
        $post->content_html = '<p>x</p><img src="/storage/content-images/foto.jpg">';
        $post->save();

        $this->actingAs($this->admin())->deleteJson("/api/admin/blog/{$post->id}")->assertNoContent();

        $this->assertModelMissing($post);
        Storage::disk('public')->assertMissing('content-images/foto.jpg');
    }

    public function test_customers_cannot_create_posts_or_upload_images(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/admin/blog', ['title' => 'x', 'html' => '<p>y</p>'])->assertForbidden();
        $this->actingAs($user)
            ->post('/api/admin/uploads/images', ['image' => UploadedFile::fake()->image('a.jpg')], ['Accept' => 'application/json'])
            ->assertForbidden();

        $this->assertDatabaseCount('blog_posts', 0);
        $this->assertEmpty(Storage::disk('public')->allFiles());
    }

    public function test_image_uploads_only_accept_images_up_to_5mb(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin)
            ->post('/api/admin/uploads/images', ['image' => UploadedFile::fake()->create('shell.php', 1, 'application/x-php')], $headers)
            ->assertJsonValidationErrors('image');
        $this->actingAs($admin)
            ->post('/api/admin/uploads/images', ['image' => UploadedFile::fake()->create('foto.jpg', 1, 'text/plain')], $headers)
            ->assertJsonValidationErrors('image');
        $this->actingAs($admin)
            ->post('/api/admin/uploads/images', ['image' => UploadedFile::fake()->image('grande.jpg')->size(6000)], $headers)
            ->assertJsonValidationErrors('image');

        $url = $this->actingAs($admin)
            ->post('/api/admin/uploads/images', ['image' => UploadedFile::fake()->image('ok.jpg')], $headers)
            ->assertCreated()
            ->json('url');

        $this->assertStringContainsString('/storage/content-images/', $url);
        $this->assertCount(1, Storage::disk('public')->allFiles('content-images'));
    }
}
