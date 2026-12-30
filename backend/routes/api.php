<?php

use App\Http\Controllers\Api\AdminShowController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AllyController;
use App\Http\Controllers\Api\ReorderController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CaseController;
use App\Http\Controllers\Api\HeroSlideController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\ProductCategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProductPhotoController;
use App\Http\Controllers\Api\QuoteController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\VideoController;
use Illuminate\Support\Facades\Route;

/* ---------- Público ---------- */
Route::get('/health', fn () => ['ok' => true, 'time' => now()->toIso8601String()]);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/brands', [BrandController::class, 'index']);
Route::get('/categories', [ProductCategoryController::class, 'index']);
Route::get('/allies', [AllyController::class, 'index']);
Route::get('/cases', [CaseController::class, 'index']);
Route::get('/case-categories', [CaseController::class, 'categories']);
Route::get('/videos', [VideoController::class, 'index']);
Route::get('/locations', [LocationController::class, 'index']);
Route::get('/hero-slides', [HeroSlideController::class, 'index']);
Route::get('/settings', [SettingsController::class, 'show']);
Route::post('/quotes', [QuoteController::class, 'submit'])->middleware('throttle:30,1');

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

/* ---------- Autenticado (Sanctum) ---------- */
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    /* Staff: lectura admin y CRUD sin DELETE */
    Route::middleware('staff:staff')->group(function () {
        Route::get('/stats', [StatsController::class, 'index']);
        Route::get('/quotes/new-count', [StatsController::class, 'newQuotesCount']);

        Route::get('/quotes', [QuoteController::class, 'index']);
        Route::get('/quotes/{id}', [QuoteController::class, 'show']);
        Route::patch('/quotes/{id}', [QuoteController::class, 'update']);

        Route::post('/products', [ProductController::class, 'store']);
        Route::patch('/products/{id}', [ProductController::class, 'update']);
        Route::get('/products/{productId}/photos', [ProductPhotoController::class, 'listFor']);
        Route::post('/product-photos/batch', [ProductPhotoController::class, 'listBatch']);
        Route::post('/products/{productId}/photos', [ProductPhotoController::class, 'store']);
        Route::post('/products/{productId}/photos/reorder', [ProductPhotoController::class, 'reorder']);
        Route::patch('/product-photos/{photoId}', [ProductPhotoController::class, 'update']);

        Route::post('/brands', [BrandController::class, 'store']);
        Route::patch('/brands/{id}', [BrandController::class, 'update']);
        Route::post('/categories', [ProductCategoryController::class, 'store']);
        Route::patch('/categories/{id}', [ProductCategoryController::class, 'update']);
        Route::post('/allies', [AllyController::class, 'store']);
        Route::patch('/allies/{id}', [AllyController::class, 'update']);
        Route::post('/cases', [CaseController::class, 'store']);
        Route::patch('/cases/{id}', [CaseController::class, 'update']);
        Route::post('/case-categories', [CaseController::class, 'storeCategory']);
        Route::patch('/case-categories/{id}', [CaseController::class, 'updateCategory']);
        Route::post('/videos', [VideoController::class, 'store']);
        Route::patch('/videos/{id}', [VideoController::class, 'update']);
        Route::post('/locations', [LocationController::class, 'store']);
        Route::patch('/locations/{id}', [LocationController::class, 'update']);
        Route::post('/hero-slides', [HeroSlideController::class, 'store']);
        Route::patch('/hero-slides/{id}', [HeroSlideController::class, 'update']);
        Route::patch('/settings', [SettingsController::class, 'update']);

        Route::post('/uploads/{bucket}', [UploadController::class, 'store']);
        Route::delete('/uploads', [UploadController::class, 'destroy']);

        // Genericos para el adapter del frontend admin
        Route::get('/admin/{resource}/{id}', AdminShowController::class);
        Route::post('/admin/{resource}/reorder', ReorderController::class);
    });

    /* Admin-only: DELETE y gestión de usuarios */
    Route::middleware('staff:admin')->group(function () {
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);
        Route::delete('/product-photos/{photoId}', [ProductPhotoController::class, 'destroy']);
        Route::delete('/brands/{id}', [BrandController::class, 'destroy']);
        Route::delete('/categories/{id}', [ProductCategoryController::class, 'destroy']);
        Route::delete('/allies/{id}', [AllyController::class, 'destroy']);
        Route::delete('/cases/{id}', [CaseController::class, 'destroy']);
        Route::delete('/case-categories/{id}', [CaseController::class, 'destroyCategory']);
        Route::delete('/videos/{id}', [VideoController::class, 'destroy']);
        Route::delete('/locations/{id}', [LocationController::class, 'destroy']);
        Route::delete('/hero-slides/{id}', [HeroSlideController::class, 'destroy']);
        Route::delete('/quotes/{id}', [QuoteController::class, 'destroy']);

        Route::get('/admins', [AdminUserController::class, 'index']);
        Route::post('/admins', [AdminUserController::class, 'store']);
        Route::patch('/admins/{id}', [AdminUserController::class, 'update']);
        Route::delete('/admins/{id}', [AdminUserController::class, 'destroy']);
    });
});
