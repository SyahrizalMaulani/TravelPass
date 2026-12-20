<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

class CustomerAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $request->merge(['phone' => $this->normalizePhone((string) $request->input('phone'))]);
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^0[0-9]{8,14}$/', Rule::unique('customers', 'phone')],
            'origin_city' => ['required', 'string', 'max:120'],
        ]);

        try {
            $customer = DB::transaction(function () use ($validated): Customer {
                $customer = Customer::create([
                    'travel_pass_code' => 'pending-'.Str::random(12),
                    'name' => trim($validated['name']),
                    'phone' => $validated['phone'],
                    'origin_city' => trim($validated['origin_city']),
                    'total_stamps' => 0,
                ]);

                $customer->travel_pass_code = 'TP'.str_pad((string) $customer->id, 3, '0', STR_PAD_LEFT);
                $customer->save();

                return $customer;
            });
        } catch (Throwable $exception) {
            if (Customer::query()->where('phone', $validated['phone'])->exists()) {
                throw ValidationException::withMessages([
                    'phone' => 'Nomor WhatsApp sudah terdaftar. Silakan masuk menggunakan nama dan nomor yang sama.',
                ]);
            }

            throw $exception;
        }

        $request->session()->regenerate();
        $request->session()->put('travel_pass_customer_id', $customer->id);

        return response()->json(['ok' => true, 'customer' => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'total_stamps' => 0,
        ]], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->merge(['phone' => $this->normalizePhone((string) $request->input('phone'))]);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^0[0-9]{8,14}$/'],
        ]);

        $customer = Customer::query()
            ->where('phone', $validated['phone'])
            ->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($validated['name']))])
            ->first();

        if (! $customer) {
            throw ValidationException::withMessages([
                'name' => 'Data tidak cocok. Periksa nama dan nomor WhatsApp saat aktivasi.',
            ]);
        }

        $request->session()->regenerate();
        $request->session()->put('travel_pass_customer_id', $customer->id);

        return response()->json(['ok' => true, 'customer' => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'total_stamps' => $customer->total_stamps,
        ]]);
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('travel_pass_customer_id');
        $request->session()->regenerateToken();

        return redirect()->route('ebook.index');
    }

    private function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (str_starts_with($digits, '62')) {
            return '0'.substr($digits, 2);
        }

        return str_starts_with($digits, '0') ? $digits : '0'.$digits;
    }
}

