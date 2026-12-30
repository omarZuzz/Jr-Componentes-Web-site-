<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['data' => SiteSetting::singleton()]);
    }

    public function update(Request $req): JsonResponse
    {
        $data = $req->validate([
            'whatsapp' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'sales_email' => ['nullable', 'email', 'max:254'],
            'requests_email' => ['nullable', 'email', 'max:254'],
            'instagram_url' => ['nullable', 'string', 'max:255'],
            'facebook_url' => ['nullable', 'string', 'max:255'],
            'linkedin_url' => ['nullable', 'string', 'max:255'],
            'hero_tagline' => ['nullable', 'string', 'max:255'],
            'hero_cta' => ['nullable', 'string', 'max:255'],
            'finder_title' => ['nullable', 'string', 'max:255'],
            'finder_subtitle' => ['nullable', 'string', 'max:255'],
            'allies_title' => ['nullable', 'string', 'max:255'],
            'footer_tagline' => ['nullable', 'string', 'max:255'],
        ]);
        $s = SiteSetting::singleton();
        $s->fill($data);
        $s->save();
        return response()->json(['data' => $s->fresh()]);
    }
}
