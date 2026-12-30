<?php

namespace Tests\Feature;

use App\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class AdminsTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_editor_cannot_list_admins(): void
    {
        $this->actingAsRole('editor');
        $this->getJson('/api/admins')->assertStatus(403);
    }

    public function test_admin_crud_admins(): void
    {
        $self = $this->actingAsRole('admin');

        $create = $this->postJson('/api/admins', [
            'email' => 'new@test.cl',
            'password' => 'passw0rd1',
            'role' => 'editor',
            'display_name' => 'Nuevo',
        ])->assertCreated()
          ->assertJsonPath('data.role', 'editor');

        $id = $create->json('data.id');

        $this->patchJson("/api/admins/$id", ['role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');

        $this->deleteJson("/api/admins/$id")->assertOk();
        $this->assertDatabaseMissing('admins', ['id' => $id]);
    }

    public function test_cannot_delete_self(): void
    {
        $self = $this->actingAsRole('admin');
        $this->deleteJson("/api/admins/{$self->id}")->assertStatus(422);
    }

    public function test_duplicate_email_rejected(): void
    {
        $this->makeAdmin('editor', ['email' => 'dup@test.cl']);
        $this->actingAsRole('admin');
        $this->postJson('/api/admins', [
            'email' => 'dup@test.cl',
            'password' => 'passw0rd1',
            'role' => 'editor',
        ])->assertStatus(422);
    }

    public function test_duplicate_email_case_insensitive(): void
    {
        $this->makeAdmin('editor', ['email' => 'mix@test.cl']);
        $this->actingAsRole('admin');
        $this->postJson('/api/admins', [
            'email' => 'MIX@test.cl',
            'password' => 'passw0rd1',
            'role' => 'editor',
        ])->assertStatus(422);
    }
}
