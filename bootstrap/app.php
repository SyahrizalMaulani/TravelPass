<?php

use App\Http\Middleware\RequireUserRole;
use App\Http\Middleware\RequireCustomerSession;
use App\Http\Middleware\RequireManpowerRoute;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->redirectGuestsTo(function (Request $request): string {
            if ($request->is('admin*')) return '/admin/login';
            if ($request->is('spg*') || $request->is('gs*')) return '/spg/login';
            return '/login';
        });
        $middleware->alias([
            'role' => RequireUserRole::class,
            'customer.session' => RequireCustomerSession::class,
            'manpower.route' => RequireManpowerRoute::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
