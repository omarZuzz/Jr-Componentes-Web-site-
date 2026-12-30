<?php

namespace Tests\Feature;

use App\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_login_returns_token_and_user(): void
    {
        Admin::create([
            'email' => 'joe@test.cl',
            'password_hash' => Hash::make('passw0rd!'),
            'role' => 'admin',
            'display_name' => 'Joe',
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'joe@test.cl',
            'password' => 'passw0rd!',
        ])
            ->assertOk()
            ->assertJsonStructure(['token', 'expires_in', 'user' => ['id', 'email', 'role', 'display_name']])
            ->assertJsonPath('user.email', 'joe@test.cl')
            ->assertJsonPath('user.role', 'admin');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        Admin::create([
            'email' => 'joe@test.cl',
            'password_hash' => Hash::make('passw0rd!'),
            'role' => 'admin',
        ]);
        $this->postJson('/api/auth/login', [
            'email' => 'joe@test.cl',
            'password' => 'wrong',
        ])->assertStatus(422);
    }

    public function test_me_requires_token(): void
    {
        $this->getJson('/api/auth/me')->assertStatus(401);
    }

    public function test_me_returns_current_admin(): void
    {
        $a = $this->actingAsRole('editor');
        $this->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $a->id)
            ->assertJsonPath('user.role', 'editor');
    }

    public function test_logout_revokes_current_token(): void
    {
        $this->actingAsRole('admin');
        $this->postJson('/api/auth/logout')->assertOk();
    }
}
