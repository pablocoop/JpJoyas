<?php

namespace Tests\Feature\Api;

use App\Models\InfoContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

class ContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_content_is_sanitized(): void
    {
        InfoContent::query()->create(['section' => 'descripcion', 'body' => '<p onclick="x()">Hola<script>alert(1)</script></p>']);

        $this->getJson('/api/content')
            ->assertOk()
            ->assertJsonPath('data.descripcion', '<p>Hola</p>')
            ->assertJsonPath('data.historia', '');
    }

    public function test_admin_updates_content_and_the_change_is_audited(): void
    {
        $admin = User::factory()->admin()->withTwoFactor()->create();

        $this->actingAs($admin)
            ->putJson('/api/admin/content/historia', ['html' => '<p>Nueva historia</p><img src="x" onerror="alert(1)">'])
            ->assertNoContent();

        $this->assertSame('<p>Nueva historia</p><img src="x" />', InfoContent::query()->where('section', 'historia')->value('body'));

        $activity = Activity::query()->latest('id')->first();
        $this->assertSame('Actualizó "Quién soy"', $activity->description);
        $this->assertTrue($activity->causer->is($admin));
    }

    public function test_empty_content_is_rejected(): void
    {
        $admin = User::factory()->admin()->withTwoFactor()->create();

        $this->actingAs($admin)->putJson('/api/admin/content/historia', ['html' => '<p> </p>'])->assertUnprocessable();
        $this->actingAs($admin)->putJson('/api/admin/content/historia', ['html' => ''])->assertJsonValidationErrors('html');
    }

    public function test_unknown_sections_return_404(): void
    {
        $admin = User::factory()->admin()->withTwoFactor()->create();

        $this->actingAs($admin)->putJson('/api/admin/content/otra', ['html' => '<p>x</p>'])->assertNotFound();
    }
}
