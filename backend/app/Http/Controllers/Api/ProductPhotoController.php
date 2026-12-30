<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductPhoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductPhotoController extends Controller
{
    public function store(string $productId, Request $req): JsonResponse
    {
        Product::findOrFail($productId);
        $data = $req->validate([
            'path' => ['required', 'string'],
            'alt' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'is_main' => ['boolean'],
        ]);

        return DB::transaction(function () use ($productId, $data) {
            if (! empty($data['is_main'])) {
                ProductPhoto::where('product_id', $productId)->update(['is_main' => false]);
            }
            $p = new ProductPhoto();
            $p->fill($data + ['product_id' => $productId]);
            $p->save();
            return response()->json(['data' => $p->fresh()], 201);
        });
    }

    public function update(string $photoId, Request $req): JsonResponse
    {
        $photo = ProductPhoto::findOrFail($photoId);
        $data = $req->validate([
            'alt' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer'],
            'is_main' => ['boolean'],
        ]);

        return DB::transaction(function () use ($photo, $data) {
            if (! empty($data['is_main'])) {
                ProductPhoto::where('product_id', $photo->product_id)
                    ->where('id', '!=', $photo->id)
                    ->update(['is_main' => false]);
            }
            $photo->fill($data);
            $photo->save();
            return response()->json(['data' => $photo->fresh()]);
        });
    }

    public function destroy(string $photoId): JsonResponse
    {
        ProductPhoto::findOrFail($photoId)->delete();
        return response()->json(['ok' => true]);
    }

    public function listFor(string $productId): JsonResponse
    {
        Product::findOrFail($productId);
        $rows = ProductPhoto::where('product_id', $productId)
            ->orderByDesc('is_main')
            ->orderBy('sort_order')
            ->get();
        return response()->json(['data' => $rows]);
    }

    public function listBatch(Request $req): JsonResponse
    {
        $data = $req->validate([
            'product_ids' => ['required', 'array'],
            'product_ids.*' => ['string'],
        ]);
        $rows = ProductPhoto::whereIn('product_id', $data['product_ids'])->get();
        return response()->json(['data' => $rows]);
    }

    public function reorder(string $productId, Request $req): JsonResponse
    {
        Product::findOrFail($productId);
        $data = $req->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['string'],
        ]);
        DB::transaction(function () use ($productId, $data) {
            foreach ($data['ids'] as $i => $id) {
                ProductPhoto::where('id', $id)
                    ->where('product_id', $productId)
                    ->update(['sort_order' => $i * 10]);
            }
        });
        return response()->json(['ok' => true]);
    }
}
