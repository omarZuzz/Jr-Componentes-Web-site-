<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\Laravel\Facades\Image;

class UploadController extends Controller
{
    private const BUCKETS = ['products', 'brands', 'allies', 'videos', 'site'];
    private const MAX_SIDE = 1920;
    private const QUALITY = 82;

    public function store(string $bucket, Request $req): JsonResponse
    {
        if (! in_array($bucket, self::BUCKETS, true)) {
            abort(422, 'Bucket inválido.');
        }
        $req->validate([
            'file' => ['required', 'file', 'image', 'max:5120'],
        ]);

        $file = $req->file('file');
        $img = Image::decodePath($file->getRealPath());
        $img->scaleDown(self::MAX_SIDE, self::MAX_SIDE);
        $encoded = $img->encode(new WebpEncoder(quality: self::QUALITY));

        $filename = Str::uuid() . '.webp';
        $path = $bucket . '/' . $filename;
        Storage::disk('public')->put($path, (string) $encoded);

        return response()->json([
            'path' => $path,
            'url' => rtrim(env('MEDIA_PUBLIC_URL', env('APP_URL', 'http://localhost:8080') . '/storage'), '/') . '/' . $path,
            'width' => $img->width(),
            'height' => $img->height(),
            'bytes' => strlen((string) $encoded),
        ], 201);
    }

    public function destroy(Request $req): JsonResponse
    {
        $data = $req->validate(['path' => ['required', 'string', 'max:255']]);
        $path = $data['path'];

        if (str_contains($path, '..')
            || str_starts_with($path, '/')
            || str_contains($path, '\\')
            || preg_match('/[\x00-\x1f]/', $path)) {
            abort(422, 'Path inválido.');
        }

        $parts = explode('/', $path, 2);
        if (count($parts) !== 2 || ! in_array($parts[0], self::BUCKETS, true)) {
            abort(422, 'Path inválido.');
        }

        Storage::disk('public')->delete($path);
        return response()->json(['ok' => true]);
    }
}
