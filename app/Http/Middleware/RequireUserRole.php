<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireUserRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (! $request->user()) {
            return redirect()->route('spg.login');
        }

        if ($request->user()->role === 'manpower' && ! $request->user()->is_active) {
            abort(403, 'Akun Manpower ini tidak aktif.');
        }

        abort_unless(in_array($request->user()->role, $roles, true), 403);

        return $next($request);
    }
}
