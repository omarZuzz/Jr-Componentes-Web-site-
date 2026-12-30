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
use Illuminate\Http\Request;

class ReorderController extends Controller
{
    private const MAP = [
        'products' => Product::class,
        'brands' => Brand::class,
        'categories' => ProductCategory::class,
        'allies' => Ally::class,
        'cases' => CaseStudy::class,
        'case-categories' => CaseCategory::class,
        'videos' => Video::class,
        'locations' => Location::class,
        'hero-slides' => HeroSlide::class,
    ];

    public function __invoke(string $resource, Request $req): JsonResponse
    {
        if (! isset(self::MAP[$resource])) {
            abort(404, 'Recurso desconocido.');
        }
        $data = $req->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['uuid'],
        ]);
        $model = self::MAP[$resource];
        foreach (array_values($data['ids']) as $i => $id) {
            $model::where('id', $id)->update(['sort_order' => ($i + 1) * 10]);
        }
        return response()->json(['ok' => true]);
    }
}
