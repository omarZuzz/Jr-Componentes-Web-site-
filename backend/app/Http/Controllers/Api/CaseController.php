<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\CaseCategory;
use App\Models\CaseStudy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CaseController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        $q = CaseStudy::query()->with('category')->orderBy('sort_order');
        if (! ($req->user()?->isStaff() && $req->boolean('all'))) {
            $q->where('published', true);
        }
        return response()->json(['data' => $q->get()]);
    }

    public function categories(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(CaseCategory::class)
            : $this->publicList(CaseCategory::class);
    }

    public function store(Request $req): JsonResponse { return $this->createModel(CaseStudy::class, $this->payload($req)); }
    public function update(string $id, Request $req): JsonResponse { return $this->updateModel(CaseStudy::findOrFail($id), $this->payload($req)); }
    public function destroy(string $id): JsonResponse { return $this->deleteModel(CaseStudy::findOrFail($id)); }

    public function storeCategory(Request $req): JsonResponse { return $this->createModel(CaseCategory::class, $this->categoryPayload($req)); }
    public function updateCategory(string $id, Request $req): JsonResponse { return $this->updateModel(CaseCategory::findOrFail($id), $this->categoryPayload($req, $id)); }
    public function destroyCategory(string $id): JsonResponse { return $this->deleteModel(CaseCategory::findOrFail($id)); }

    private function payload(Request $req): array
    {
        return $req->validate([
            'client_name' => ['required', 'string', 'max:255'],
            'sector' => ['nullable', 'string', 'max:255'],
            'category_id' => ['nullable', 'uuid', 'exists:case_categories,id'],
            'description' => ['nullable', 'string'],
            'logo_path' => ['nullable', 'string'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }

    private function categoryPayload(Request $req, ?string $id = null): array
    {
        return $req->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:case_categories,slug' . ($id ? ",$id" : '')],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }
}
