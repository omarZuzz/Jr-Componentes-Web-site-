<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\HeroSlide;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HeroSlideController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(HeroSlide::class)
            : $this->publicList(HeroSlide::class);
    }

    public function store(Request $req): JsonResponse { return $this->createModel(HeroSlide::class, $this->payload($req)); }
    public function update(string $id, Request $req): JsonResponse { return $this->updateModel(HeroSlide::findOrFail($id), $this->payload($req)); }
    public function destroy(string $id): JsonResponse { return $this->deleteModel(HeroSlide::findOrFail($id)); }

    private function payload(Request $req): array
    {
        return $req->validate([
            'image_path' => ['required', 'string'],
            'title' => ['nullable', 'string', 'max:255'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'cta_label' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }
}
