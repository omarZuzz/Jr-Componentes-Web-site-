<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $req): JsonResponse
    {
        $data = $req->validate([
            'email'    => ['required', 'email', 'max:254'],
            'password' => ['required', 'string', 'min:1'],
        ]);

        $admin = Admin::whereRaw('LOWER(email) = ?', [strtolower($data['email'])])->first();
        if (! $admin || ! Hash::check($data['password'], $admin->password_hash)) {
            throw ValidationException::withMessages([
                'email' => __('Credenciales inválidas.'),
            ]);
        }

        $admin->forceFill(['last_seen_at' => now()])->save();

        $ttlMinutes = (int) env('SANCTUM_TOKEN_EXPIRATION', 43200);
        $token = $admin->createToken('panel', ['*'], now()->addMinutes($ttlMinutes))->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $this->userPayload($admin),
            'expires_in' => $ttlMinutes * 60,
        ]);
    }

    public function me(Request $req): JsonResponse
    {
        return response()->json(['user' => $this->userPayload($req->user())]);
    }

    public function logout(Request $req): JsonResponse
    {
        $req->user()->currentAccessToken()?->delete();
        return response()->json(['ok' => true]);
    }

    private function userPayload(Admin $a): array
    {
        return [
            'id' => $a->id,
            'email' => $a->email,
            'display_name' => $a->display_name,
            'role' => $a->role,
        ];
    }
}
