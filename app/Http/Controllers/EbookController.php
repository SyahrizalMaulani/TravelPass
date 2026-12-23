<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class EbookController extends Controller
{
    public function index(Request $request, ?string $travelPassCode = null): View
    {
        $requestedCode = strtoupper(trim((string) ($travelPassCode ?: $request->query('id', ''))));
        $invalidPass = null;

        if ($requestedCode !== '') {
            $customer = Customer::query()->where('travel_pass_code', $requestedCode)->first();

            if ($customer && $customer->activation_status === 'active') {
                $request->session()->put('travel_pass_customer_id', $customer->id);
            } else {
                $request->session()->forget('travel_pass_customer_id');
                $invalidPass = $customer
                    ? 'Bukti Gojek PLUS masih menunggu verifikasi Manpower.'
                    : 'Kode Travel Pass tidak ditemukan.';
            }
        }

        return view('welcome', ['invalidPass' => $invalidPass]);
    }

    public function status(Request $request): JsonResponse
    {
        $customer = $this->currentCustomer($request);

        if (! $customer) {
            return response()->json(['ok' => false, 'message' => 'Customer belum login.'], 401);
        }

        $customer->load(['stampLogs.merchant:id,code,name,promo_label']);
        $stamps = $customer->stampLogs->mapWithKeys(fn ($stamp): array => [
            $stamp->merchant->code => $stamp->validated_at->toIso8601String(),
        ]);

        return response()->json(['ok' => true, 'customer' => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'origin_city' => $customer->origin_city,
            'total_stamps' => $stamps->count(),
            'stamps' => $stamps,
        ]]);
    }

    public function qrPayload(Request $request, Merchant $merchant): JsonResponse
    {
        $customer = $this->currentCustomer($request);

        if (! $customer) {
            return response()->json(['ok' => false, 'message' => 'Customer belum login.'], 401);
        }

        if (! $merchant->is_active) {
            return response()->json(['ok' => false, 'message' => 'Merchant sedang tidak aktif.'], 409);
        }

        if ($customer->stampLogs()->whereBelongsTo($merchant)->exists()) {
            return response()->json(['ok' => false, 'message' => 'Stamp untuk merchant ini sudah berhasil diklaim.'], 409);
        }

        $payload = [
            'customer_id' => $customer->travel_pass_code,
            'merchant_id' => $merchant->code,
            'signature' => hash_hmac('sha256', $customer->travel_pass_code.'|'.$merchant->code, config('app.key')),
        ];

        return response()->json(['ok' => true, 'payload' => json_encode($payload, JSON_THROW_ON_ERROR)]);
    }

    public function saveMemory(Request $request): JsonResponse
    {
        $customer = $this->currentCustomer($request);

        if (! $customer) {
            return response()->json(['ok' => false, 'message' => 'Customer belum login.'], 401);
        }

        $validated = $request->validate([
            'memory_date' => ['nullable', 'date'],
            'memory_favorite_place' => ['nullable', 'string', 'max:255'],
            'memory_favorite_merchant' => ['nullable', 'string', 'max:255'],
            'memory_highlight' => ['nullable', 'string', 'max:2000'],
            'memory_note' => ['nullable', 'string', 'max:3000'],
        ]);

        $customer->update($validated);

        return response()->json(['ok' => true, 'message' => 'Memories tersimpan.']);
    }

    private function currentCustomer(Request $request): ?Customer
    {
        $customerId = $request->session()->get('travel_pass_customer_id');

        return $customerId ? Customer::query()->find($customerId) : null;
    }
}
