<?php

namespace App\Http\Middleware;

use App\Models\Customer;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireCustomerSession
{
    public function handle(Request $request, Closure $next): Response
    {
        $routeCode = $request->route('travelPassCode');
        $customerId = $request->session()->get('travel_pass_customer_id');
        $customer = $customerId ? Customer::query()->find($customerId) : null;

        if ($routeCode !== null) {
            $requestedCustomer = Customer::query()
                ->where('travel_pass_code', strtoupper((string) $routeCode))
                ->where('activation_status', 'active')
                ->first();
            if (! $requestedCustomer) {
                return redirect()->route('customer.login.page');
            }

            if (! $customer || $customer->travel_pass_code !== $requestedCustomer->travel_pass_code) {
                $request->session()->forget('travel_pass_customer_id');
                $request->session()->regenerate();
                $customer = null;
            }

            $customer ??= $requestedCustomer;
            $request->session()->put('travel_pass_customer_id', $customer->id);
        }

        if (! $customer || $customer->activation_status !== 'active') {
            $request->session()->forget('travel_pass_customer_id');
            return $request->expectsJson()
                ? response()->json(['ok' => false, 'message' => 'Sesi customer berakhir. Silakan masuk kembali.'], 401)
                : redirect()->route('customer.login.page');
        }

        return $next($request);
    }
}
