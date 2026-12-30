<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(Location::class)
            : $this->publicList(Location::class);
    }

    public function store(Request $req): JsonResponse { return $this->createModel(Location::class, $this->payload($req)); }
    public function update(string $id, Request $req): JsonResponse { return $this->updateModel(Location::findOrFail($id), $this->payload($req)); }
    public function destroy(string $id): JsonResponse { return $this->deleteModel(Location::findOrFail($id)); }

    private function payload(Request $req): array
    {
        return $req->validate([
            'city' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:254'],
            'phone' => ['nullable', 'string', 'max:255'],
            'maps_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }
}
