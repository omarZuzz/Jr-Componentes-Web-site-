<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ally;
use App\Models\Brand;
use App\Models\CaseCategory;
use App\Models\CaseStudy;
use App\Models\HeroSlide;
use App\Models\Location;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Video;
use Illuminate\Http\JsonResponse;

class AdminShowController extends Controller
{
    private const MAP = [
        'products' => [Product::class, ['photos', 'brand', 'category']],
        'brands' => [Brand::class, []],
        'categories' => [ProductCategory::class, []],
        'allies' => [Ally::class, []],
        'cases' => [CaseStudy::class, ['category']],
        'case-categories' => [CaseCategory::class, []],
        'videos' => [Video::class, []],
        'locations' => [Location::class, []],
        'hero-slides' => [HeroSlide::class, []],
    ];

    public function __invoke(string $resource, string $id): JsonResponse
    {
        if (! isset(self::MAP[$resource])) {
            abort(404, 'Recurso desconocido.');
        }
        [$model, $with] = self::MAP[$resource];
        $row = $model::with($with)->findOrFail($id);
        return response()->json(['data' => $row]);
    }
}
