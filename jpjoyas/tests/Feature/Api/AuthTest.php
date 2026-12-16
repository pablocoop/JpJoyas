<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_me_returns_null_for_guests(): void
    {
        $this->getJson('/api/me')->assertOk()->assertExactJson(['user' => null]);
    }

    public function test_me_returns_the_current_user(): void
    {
        $user = User::factory()->create(['username' => 'cliente']);

        $this->actingAs($user)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.username', 'cliente')
            ->assertJsonPath('user.is_admin', false)
            ->assertJsonPath('user.two_factor_enabled', false)
            ->assertJsonMissingPath('user.password');
    }

    public function test_users_can_register_and_receive_a_verification_email(): void
    {
        Notification::fake();

        $this->postJson('/register', [
            'name' => 'Ana',
            'username' => 'ana',
            'email' => 'ana@example.com',
            'password' => 'una-clave-segura',
            'password_confirmation' => 'una-clave-segura',
        ])->assertCreated();

        $this->assertAuthenticated();
        $user = User::query()->where('email', 'ana@example.com')->firstOrFail();
        $this->assertFalse($user->is_admin);
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_registration_requires_a_unique_username(): void
    {
        User::factory()->create(['username' => 'ana']);

        $this->postJson('/register', [
            'name' => 'Ana',
            'username' => 'ana',
            'email' => 'otra@example.com',
            'password' => 'una-clave-segura',
            'password_confirmation' => 'una-clave-segura',
        ])->assertUnprocessable()->assertJsonValidationErrors('username');
    }

    public function test_registration_cannot_grant_admin(): void
    {
        $this->postJson('/register', [
            'name' => 'Ana',
            'username' => 'ana',
            'email' => 'ana@example.com',
            'password' => 'una-clave-segura',
            'password_confirmation' => 'una-clave-segura',
            'is_admin' => true,
        ])->assertCreated();

        $this->assertFalse(User::query()->where('email', 'ana@example.com')->value('is_admin'));
    }

    public function test_users_can_log_in_and_out(): void
    {
        $user = User::factory()->create();

        $this->postJson('/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()
            ->assertJson(['two_factor' => false]);
        $this->assertAuthenticatedAs($user);

        $this->postJson('/logout')->assertNoContent();
        $this->assertGuest();
    }

    public function test_wrong_password_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->postJson('/login', ['email' => $user->email, 'password' => 'incorrecta'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
        $this->assertGuest();
    }

    public function test_login_is_rate_limited(): void
    {
        $user = User::factory()->create();

        foreach (range(1, 5) as $_) {
            $this->postJson('/login', ['email' => $user->email, 'password' => 'incorrecta']);
        }

        $this->postJson('/login', ['email' => $user->email, 'password' => 'incorrecta'])->assertStatus(429);
    }

    public function test_users_with_two_factor_must_provide_a_valid_code(): void
    {
        $google2fa = new Google2FA;
        $secret = $google2fa->generateSecretKey();
        $user = User::factory()->create();
        $user->forceFill([
            'two_factor_secret' => encrypt($secret),
            'two_factor_recovery_codes' => encrypt(json_encode(['codigo-1'])),
            'two_factor_confirmed_at' => now(),
        ])->save();

        $this->postJson('/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()
            ->assertJson(['two_factor' => true]);
        $this->assertGuest();

        $this->postJson('/two-factor-challenge', ['code' => '000000'])->assertUnprocessable();
        $this->assertGuest();

        $this->postJson('/two-factor-challenge', ['code' => $google2fa->getCurrentOtp($secret)])->assertNoContent();
        $this->assertAuthenticatedAs($user);
    }

    public function test_password_reset_email_links_to_the_spa(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->postJson('/forgot-password', ['email' => $user->email])->assertOk();

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            $url = $notification->toMail($user)->actionUrl;

            return str_contains($url, '/reset-password/'.$notification->token)
                && str_contains($url, 'email='.urlencode($user->email));
        });
    }

    public function test_users_can_update_their_profile(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->putJson('/user/profile-information', [
            'name' => 'Nuevo nombre',
            'username' => 'nuevo_usuario',
            'email' => $user->email,
        ])->assertOk();

        $this->assertSame('nuevo_usuario', $user->fresh()->username);
    }

    public function test_users_can_delete_their_account_with_their_password(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->deleteJson('/api/me', ['password' => 'incorrecta'])->assertUnprocessable();
        $this->assertModelExists($user);

        $this->actingAs($user)->deleteJson('/api/me', ['password' => 'password'])->assertNoContent();
        $this->assertModelMissing($user);
    }

    public function test_the_admin_account_cannot_be_deleted_from_the_site(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->deleteJson('/api/me', ['password' => 'password'])->assertUnprocessable();
        $this->assertModelExists($admin);
    }
}
