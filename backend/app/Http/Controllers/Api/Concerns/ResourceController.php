<?php

namespace App\Http\Controllers\Api\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait ResourceController
{
    protected function publicList(string $modelClass, string $orderBy = 'sort_order'): JsonResponse
    {
        $items = $modelClass::published()->orderBy($orderBy)->get();
        return response()->json(['data' => $items]);
    }

    protected function adminList(string $modelClass, string $orderBy = 'sort_order'): JsonResponse
    {
        $items = $modelClass::orderBy($orderBy)->get();
        return response()->json(['data' => $items]);
    }

    protected function createModel(string $modelClass, array $data): JsonResponse
    {
        $m = new $modelClass();
        $m->fill($data);
        $m->save();
        return response()->json(['data' => $m->fresh()], 201);
    }

    protected function updateModel(Model $m, array $data): JsonResponse
    {
        $m->fill($data);
        $m->save();
        return response()->json(['data' => $m->fresh()]);
    }

    protected function deleteModel(Model $m): JsonResponse
    {
        $m->delete();
        return response()->json(['ok' => true]);
    }

    protected function reorderIds(string $modelClass, array $ids): JsonResponse
    {
        foreach (array_values($ids) as $i => $id) {
            $modelClass::where('id', $id)->update(['sort_order' => ($i + 1) * 10]);
        }
        return response()->json(['ok' => true]);
    }
}
