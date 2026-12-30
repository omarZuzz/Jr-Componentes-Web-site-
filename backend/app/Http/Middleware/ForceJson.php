<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class ForceJson
{
    public function handle(Request $req, Closure $next)
    {
        $req->headers->set('Accept', 'application/json');
        return $next($req);
    }
}
