<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\StampLog;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class SpgController extends Controller
{
    public function scanner(Request $request): View
    {
        abort_unless($request->user()?->manpower_type === 'spg', 403);

        return view('welcome');
    }

    public function groundStaffScanner(Request $request): View
    {
        abort_unless($request->user()?->manpower_type === 'gs', 403);

        return view('welcome');
    }

    public function validateStamp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => ['required', 'string', 'max:20'],
            'signature' => ['nullable', 'string', 'size:64'],
            'manual' => ['sometimes', 'boolean'],
        ]);
        $user = $request->user();
        $merchant = $user?->merchant;

        if (! $user || $user->role !== 'manpower' || $user->manpower_type !== 'spg' || ! $merchant || ! $merchant->is_active) {
            return response()->json(['ok' => false, 'message' => 'Akun SPG tidak terhubung ke merchant aktif.'], 403);
        }

        $customerCode = strtoupper(trim($validated['customer_id']));
        $manual = (bool) ($validated['manual'] ?? false);

        if (! $manual) {
            $expectedSignature = hash_hmac('sha256', $customerCode.'|'.$merchant->code, config('app.key'));
            if (! isset($validated['signature']) || ! hash_equals($expectedSignature, $validated['signature'])) {
                return response()->json(['ok' => false, 'message' => 'QR tidak valid atau bukan untuk merchant ini.'], 422);
            }
        }

        try {
            $result = DB::transaction(function () use ($customerCode, $merchant, $user): array {
                $customer = Customer::query()
                    ->where('travel_pass_code', $customerCode)
                    ->lockForUpdate()
                    ->first();

                if (! $customer) {
                    return ['status' => 404, 'message' => 'Customer tidak ditemukan.'];
                }

                if ($customer->stampLogs()->whereBelongsTo($merchant)->exists()) {
                    return ['status' => 409, 'message' => 'Customer sudah mendapat stamp di merchant ini.'];
                }

                $stamp = StampLog::create([
                    'customer_id' => $customer->id,
                    'merchant_id' => $merchant->id,
                    'validated_by' => $user->id,
                    'validated_at' => now(),
                ]);
                $customer->total_stamps = $customer->stampLogs()->count();
                $customer->save();

                return [
                    'status' => 200,
                    'customer_id' => $customer->travel_pass_code,
                    'customer_name' => $customer->name,
                    'total_stamps' => $customer->total_stamps,
                    'validated_at' => $stamp->validated_at->toIso8601String(),
                ];
            });
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() === '23000') {
                return response()->json(['ok' => false, 'message' => 'Customer sudah mendapat stamp di merchant ini.'], 409);
            }

            throw $exception;
        }

        if ($result['status'] !== 200) {
            $status = $result['status'];
            unset($result['status']);

            return response()->json(['ok' => false, ...$result], $status);
        }

        unset($result['status']);

        return response()->json(['ok' => true, ...$result]);
    }

    public function history(Request $request): JsonResponse
    {
        $merchant = $request->user()?->merchant;

        if (! $merchant) {
            return response()->json(['ok' => false, 'message' => 'Akun SPG belum terhubung ke merchant.'], 403);
        }

        $stamps = StampLog::query()
            ->whereBelongsTo($merchant)
            ->with('customer:id,travel_pass_code,name')
            ->latest('validated_at')
            ->limit(50)
            ->get(['id', 'customer_id', 'merchant_id', 'validated_at']);

        return response()->json(['ok' => true, 'stamps' => $stamps->map(fn (StampLog $stamp): array => [
            'customer_id' => $stamp->customer->travel_pass_code,
            'customer_name' => $stamp->customer->name,
            'validated_at' => $stamp->validated_at->toIso8601String(),
        ])]);
    }
}

