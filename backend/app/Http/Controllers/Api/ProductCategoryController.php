<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductCategoryController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(ProductCategory::class)
            : $this->publicList(ProductCategory::class);
    }

    public function store(Request $req): JsonResponse
    {
        return $this->createModel(ProductCategory::class, $this->payload($req));
    }

    public function update(string $id, Request $req): JsonResponse
    {
        return $this->updateModel(ProductCategory::findOrFail($id), $this->payload($req, $id));
    }

    public function destroy(string $id): JsonResponse
    {
        return $this->deleteModel(ProductCategory::findOrFail($id));
    }

    private function payload(Request $req, ?string $id = null): array
    {
        return $req->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:product_categories,slug' . ($id ? ",$id" : '')],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }
}
