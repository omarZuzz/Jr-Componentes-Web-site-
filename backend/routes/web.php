<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * Sirve el SPA de React (frontend compilado y copiado a public/app/).
 * El catch-all debe estar al final para no pisar /api, /storage, /sanctum.
 * Si public/app/index.html no existe (entorno sin build) devuelve 404.
 */
Route::fallback(function (Request $request) {
    $index = public_path('app/index.html');
    if (! is_file($index)) {
        abort(404, 'Frontend no desplegado. Corre npm run build y copia dist/ a public/app/.');
    }
    return response()->file($index, [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-cache, no-store, must-revalidate',
    ]);
});
