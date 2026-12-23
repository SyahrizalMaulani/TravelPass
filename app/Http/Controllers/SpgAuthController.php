<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class SpgAuthController extends Controller
{
    public function showLogin(Request $request): mixed
    {
        if ($request->user()?->role === 'manpower') {
            $user = $request->user();
            $path = $user->manpower_type === 'gs'
                ? route('gs.portal', [$user->groundStaffPlacement?->code, $user->login_code])
                : route('spg.portal', [$user->merchant?->code, $user->login_code]);

            return redirect($path);
        }

        return view('welcome');
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'staff_code' => ['required', 'string', 'max:20'],
            'pin' => ['required', 'string', 'min:4', 'max:100'],
            'placement_code' => ['required', 'string', 'max:30'],
        ]);
        $routeLoginCode = strtoupper((string) $request->route('loginCode'));
        $routePlacementCode = strtoupper((string) ($request->route('merchantCode') ?? $request->route('placementCode')));

        if ($routeLoginCode !== strtoupper(trim($validated['staff_code'])) || $routePlacementCode !== strtoupper(trim($validated['placement_code']))) {
            return response()->json(['ok' => false, 'message' => 'Kode login tidak sesuai dengan penempatan pada URL.'], 422);
        }

        $user = User::query()
            ->where('login_code', strtoupper(trim($validated['staff_code'])))
            ->where('role', 'manpower')
            ->first();

        $actualPlacementCode = $user?->manpower_type === 'gs'
            ? $user->groundStaffPlacement?->code
            : $user?->merchant?->code;

        if (! $user || ! $user->is_active || $actualPlacementCode !== $validated['placement_code'] || ! Hash::check($validated['pin'], $user->password)) {
            return response()->json(['ok' => false, 'message' => 'Kode Manpower atau PIN tidak valid.'], 422);
        }

        Auth::login($user);
        $request->session()->regenerate();

        $portalUrl = $user->manpower_type === 'gs'
            ? route('gs.portal', [$user->groundStaffPlacement?->code, $user->login_code])
            : route('spg.portal', [$user->merchant?->code, $user->login_code]);

        return response()->json(['ok' => true, 'user' => [
            'name' => $user->name,
            'staff_code' => $user->login_code,
            'type' => $user->manpower_type,
            'location_type' => $user->location_type,
            'location_name' => $user->location_name,
            'merchant_code' => $user->merchant?->code,
            'portal_url' => $portalUrl,
        ]]);
    }

    public function session(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user || $user->role !== 'manpower' || ! $user->is_active) {
            return response()->json(['ok' => false], 401);
        }

        return response()->json(['ok' => true, 'user' => [
            'name' => $user->name,
            'staff_code' => $user->login_code,
            'type' => $user->manpower_type,
            'location_type' => $user->location_type,
            'location_name' => $user->location_name,
            'merchant_code' => $user->merchant?->code,
        ]]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true, 'message' => 'Anda sudah keluar dari portal Manpower.']);
    }
}


