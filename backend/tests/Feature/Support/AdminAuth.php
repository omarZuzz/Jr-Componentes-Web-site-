<?php

namespace Tests\Feature\Support;

use App\Models\Admin;
use Illuminate\Support\Facades\Hash;

trait AdminAuth
{
    protected function makeAdmin(string $role = 'admin', array $attrs = []): Admin
    {
        return Admin::create(array_merge([
            'email' => $role . '-' . uniqid() . '@test.cl',
            'password_hash' => Hash::make('secret1234'),
            'role' => $role,
            'display_name' => ucfirst($role) . ' Test',
        ], $attrs));
    }

    protected function actingAsRole(string $role = 'admin'): Admin
    {
        $a = $this->makeAdmin($role);
        $this->actingAs($a, 'sanctum');
        return $a;
    }
}
