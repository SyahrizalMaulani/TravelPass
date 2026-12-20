<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class SpgAuthController extends Controller
{
    public function showLogin(): mixed
    {
        return view('welcome');
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'staff_code' => ['required', 'string', 'max:20'],
            'pin' => ['required', 'string', 'min:4', 'max:100'],
            'placement_code' => ['required', 'string', 'max:30'],
        ]);

        $user = User::query()
            ->where('login_code', strtoupper(trim($validated['staff_code'])))
            ->where('role', 'manpower')
            ->first();

        $actualPlacementCode = $user?->manpower_type === 'gs'
            ? $user->groundStaffPlacement?->code
            : $user?->merchant?->code;

        if (! $user || $actualPlacementCode !== $validated['placement_code'] || ! Hash::check($validated['pin'], $user->password)) {
            return response()->json(['ok' => false, 'message' => 'Kode Manpower atau PIN tidak valid.'], 422);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['ok' => true, 'user' => [
            'name' => $user->name,
            'staff_code' => $user->login_code,
            'type' => $user->manpower_type,
            'location_type' => $user->location_type,
            'location_name' => $user->location_name,
            'merchant_code' => $user->merchant?->code,
        ]]);
    }

    public function session(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user || $user->role !== 'manpower') {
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

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('spg.login');
    }
}


