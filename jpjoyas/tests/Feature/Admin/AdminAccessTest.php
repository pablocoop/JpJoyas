<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    /** @return list<array{string, string}> */
    private function adminEndpoints(): array
    {
        return [
            ['GET', '/api/admin/blog'],
            ['POST', '/api/admin/blog'],
            ['PUT', '/api/admin/content/historia'],
            ['POST', '/api/admin/uploads/images'],
            ['GET', '/api/admin/activity'],
        ];
    }

    public function test_guests_get_401(): void
    {
        foreach ($this->adminEndpoints() as [$method, $uri]) {
            $this->json($method, $uri)->assertUnauthorized();
        }
    }

    public function test_customers_get_403(): void
    {
        $user = User::factory()->create();

        foreach ($this->adminEndpoints() as [$method, $uri]) {
            $this->actingAs($user)->json($method, $uri)->assertForbidden();
        }
    }

    public function test_admin_without_two_factor_is_asked_to_enable_it(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->getJson('/api/admin/blog')
            ->assertForbidden()
            ->assertJsonPath('code', 'two_factor_required');
    }

    public function test_admin_with_two_factor_can_use_the_dashboard_api(): void
    {
        $admin = User::factory()->admin()->withTwoFactor()->create();

        $this->actingAs($admin)->getJson('/api/admin/blog')->assertOk();
        $this->actingAs($admin)->getJson('/api/admin/activity')->assertOk();
    }
}
