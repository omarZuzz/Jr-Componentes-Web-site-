<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\Ally;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AllyController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(Ally::class)
            : $this->publicList(Ally::class);
    }

    public function store(Request $req): JsonResponse { return $this->createModel(Ally::class, $this->payload($req)); }
    public function update(string $id, Request $req): JsonResponse { return $this->updateModel(Ally::findOrFail($id), $this->payload($req)); }
    public function destroy(string $id): JsonResponse { return $this->deleteModel(Ally::findOrFail($id)); }

    private function payload(Request $req): array
    {
        return $req->validate([
            'name' => ['required', 'string', 'max:255'],
            'logo_path' => ['nullable', 'string'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'cta_label' => ['nullable', 'string', 'max:255'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }
}
