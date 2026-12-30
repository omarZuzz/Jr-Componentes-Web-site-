<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminUserController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Admin::orderBy('email')->get()]);
    }

    public function store(Request $req): JsonResponse
    {
        $req->merge(['email' => strtolower(trim((string) $req->input('email', '')))]);
        $data = $req->validate([
            'email' => ['required', 'email', 'max:254', 'unique:admins,email'],
            'password' => ['required', 'string', 'min:8', 'max:120'],
            'role' => ['required', 'in:admin,editor'],
            'display_name' => ['nullable', 'string', 'max:255'],
        ]);
        $a = new Admin();
        $a->fill([
            'email' => $data['email'],
            'password_hash' => Hash::make($data['password']),
            'role' => $data['role'],
            'display_name' => $data['display_name'] ?? null,
        ]);
        $a->save();
        return response()->json(['data' => $a->fresh()], 201);
    }

    public function update(string $id, Request $req): JsonResponse
    {
        $a = Admin::findOrFail($id);
        $data = $req->validate([
            'role' => ['nullable', 'in:admin,editor'],
            'display_name' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:8', 'max:120'],
        ]);
        if (isset($data['role'])) $a->role = $data['role'];
        if (array_key_exists('display_name', $data)) $a->display_name = $data['display_name'];
        if (! empty($data['password'])) $a->password_hash = Hash::make($data['password']);
        $a->save();
        return response()->json(['data' => $a->fresh()]);
    }

    public function destroy(string $id, Request $req): JsonResponse
    {
        if ($req->user()->id === $id) {
            abort(422, 'No puedes eliminar tu propia cuenta.');
        }
        Admin::findOrFail($id)->delete();
        return response()->json(['ok' => true]);
    }
}
