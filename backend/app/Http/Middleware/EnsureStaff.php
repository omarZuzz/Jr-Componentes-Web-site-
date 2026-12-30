<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class EnsureStaff
{
    public function handle(Request $req, Closure $next, string $role = 'staff')
    {
        $u = $req->user();
        if (! $u) {
            throw new HttpException(401, 'No autenticado.');
        }
        if ($role === 'admin' && ! $u->isAdmin()) {
            throw new HttpException(403, 'Requiere rol admin.');
        }
        if ($role === 'staff' && ! $u->isStaff()) {
            throw new HttpException(403, 'Requiere rol staff.');
        }
        return $next($req);
    }
}
