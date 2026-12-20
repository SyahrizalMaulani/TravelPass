<?php

namespace App\Http\Controllers;

use App\Models\Merchant;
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
            'merchant_code' => ['required', 'string', 'exists:merchants,code'],
            'pin' => ['required', 'string', 'min:4', 'max:100'],
        ]);

        $user = User::query()
            ->where('login_code', strtoupper($validated['merchant_code']))
            ->where('role', 'spg')
            ->first();

        if (! $user || ! Hash::check($validated['pin'], $user->password)) {
            return response()->json(['ok' => false, 'message' => 'Merchant atau PIN tidak valid.'], 422);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['ok' => true, 'user' => [
            'name' => $user->name,
            'merchant_code' => $user->login_code,
            'merchant_name' => $user->merchant?->name,
        ]]);
    }

    public function session(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user || $user->role !== 'spg') {
            return response()->json(['ok' => false], 401);
        }

        return response()->json(['ok' => true, 'user' => [
            'name' => $user->name,
            'merchant_code' => $user->login_code,
            'merchant_name' => $user->merchant?->name,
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


