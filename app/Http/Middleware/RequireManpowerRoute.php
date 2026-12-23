<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireManpowerRoute
{
    public function handle(Request $request, Closure $next, string $type): Response
    {
        $user = $request->user();
        abort_unless($user && $user->role === 'manpower' && $user->manpower_type === $type && $user->is_active, 403);

        $placementCode = strtoupper((string) ($request->route('placementCode') ?? $request->route('merchantCode')));
        $loginCode = strtoupper((string) $request->route('loginCode'));
        $actualPlacement = $type === 'spg'
            ? $user->merchant?->code
            : $user->groundStaffPlacement?->code;

        abort_unless($user->login_code === $loginCode && $actualPlacement === $placementCode, 403);

        return $next($request);
    }
}
