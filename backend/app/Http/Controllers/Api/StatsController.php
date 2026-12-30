<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ally;
use App\Models\Brand;
use App\Models\CaseStudy;
use App\Models\Location;
use App\Models\Product;
use App\Models\QuoteRequest;
use App\Models\Video;
use Illuminate\Http\JsonResponse;

class StatsController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => [
                'products' => [
                    'total' => Product::count(),
                    'published' => Product::where('published', true)->count(),
                ],
                'brands' => Brand::count(),
                'allies' => Ally::count(),
                'cases' => CaseStudy::count(),
                'videos' => Video::count(),
                'locations' => Location::count(),
                'quotes' => [
                    'total' => QuoteRequest::count(),
                    'nuevas' => QuoteRequest::where('status', 'nueva')->count(),
                    'en_gestion' => QuoteRequest::where('status', 'en_gestion')->count(),
                    'cerradas' => QuoteRequest::where('status', 'cerrada')->count(),
                    'last_7_days' => QuoteRequest::where('created_at', '>=', now()->subDays(7))->count(),
                    'last_30_days' => QuoteRequest::where('created_at', '>=', now()->subDays(30))->count(),
                ],
            ],
        ]);
    }

    public function newQuotesCount(): JsonResponse
    {
        return response()->json([
            'data' => ['count' => QuoteRequest::where('status', 'nueva')->count()],
        ]);
    }
}
