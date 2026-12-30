<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $this->isStaff($req) && $req->boolean('all')
            ? $this->adminList(Brand::class)
            : $this->publicList(Brand::class);
    }

    public function store(Request $req): JsonResponse
    {
        return $this->createModel(Brand::class, $this->payload($req));
    }

    public function update(string $id, Request $req): JsonResponse
    {
        return $this->updateModel(Brand::findOrFail($id), $this->payload($req, $id));
    }

    public function destroy(string $id): JsonResponse
    {
        return $this->deleteModel(Brand::findOrFail($id));
    }

    private function payload(Request $req, ?string $id = null): array
    {
        return $req->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:brands,slug' . ($id ? ",$id" : '')],
            'logo_path' => ['nullable', 'string'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }

    private function isStaff(Request $req): bool { return $req->user() && $req->user()->isStaff(); }
}
