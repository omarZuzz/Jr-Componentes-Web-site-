<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VideoController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        return $req->user()?->isStaff() && $req->boolean('all')
            ? $this->adminList(Video::class)
            : $this->publicList(Video::class);
    }

    public function store(Request $req): JsonResponse { return $this->createModel(Video::class, $this->payload($req)); }
    public function update(string $id, Request $req): JsonResponse { return $this->updateModel(Video::findOrFail($id), $this->payload($req)); }
    public function destroy(string $id): JsonResponse { return $this->deleteModel(Video::findOrFail($id)); }

    private function payload(Request $req): array
    {
        $data = $req->validate([
            'title' => ['required', 'string', 'max:255'],
            'poster_path' => ['nullable', 'string'],
            'video_path' => ['nullable', 'string'],
            'video_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
        if (empty($data['video_path']) && empty($data['video_url'])) {
            abort(422, 'Debe indicar video_path o video_url.');
        }
        return $data;
    }
}
