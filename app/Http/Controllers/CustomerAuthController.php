<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Services\SupabasePrivateStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CustomerAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $request->merge(['phone' => $this->normalizePhone((string) $request->input('phone'))]);
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^0[0-9]{8,14}$/', 'max:25', Rule::unique('customers', 'phone')],
            'origin_city' => ['required', 'string', 'max:120'],
            'plus_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);
        $validated['phone'] = $this->normalizePhone($validated['phone']);
        $proofPath = app(SupabasePrivateStorage::class)->upload(
            $validated['plus_proof']->getContent(),
            strtolower($validated['plus_proof']->extension()),
        );
        $customer = DB::transaction(function () use ($validated, $proofPath): Customer {
            $customer = Customer::create([
                'travel_pass_code' => $this->makeTravelPassCode($validated['name']),
                'name' => trim($validated['name']),
                'phone' => $validated['phone'],
                'origin_city' => trim($validated['origin_city']),
                'total_stamps' => 0,
                'activation_status' => 'pending',
                'registration_location_type' => 'online',
                'registration_location_name' => 'Pendaftaran Online',
            ]);
            $customer->plusVerification()->create(['status' => 'pending', 'proof_path' => $proofPath]);

            return $customer;
        });

        return response()->json(['ok' => true, 'customer' => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'total_stamps' => 0,
            'activation_status' => 'pending',
            'message' => 'Bukti Gojek PLUS diterima. Akun aktif setelah diperiksa Manpower.',
        ]], 202);
    }

    public function registerByManpower(Request $request): JsonResponse
    {
        $request->merge(['phone' => $this->normalizePhone((string) $request->input('phone'))]);
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^0[0-9]{8,14}$/', 'max:25', Rule::unique('customers', 'phone')],
            'origin_city' => ['required', 'string', 'max:120'],
            'plus_valid_until' => ['required', 'date', 'after_or_equal:today'],
            'plus_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);
        $validated['phone'] = $this->normalizePhone($validated['phone']);
        $proofPath = app(SupabasePrivateStorage::class)->upload(
            $validated['plus_proof']->getContent(),
            strtolower($validated['plus_proof']->extension()),
        );
        $user = $request->user();
        $customer = DB::transaction(function () use ($validated, $proofPath, $user): Customer {
            $customer = Customer::create([
                'travel_pass_code' => $this->makeTravelPassCode($validated['name']),
                'name' => trim($validated['name']),
                'phone' => $validated['phone'],
                'origin_city' => trim($validated['origin_city']),
                'total_stamps' => 0,
                'activation_status' => 'active',
                'registered_by' => $user->id,
                'registration_location_type' => $user->location_type,
                'registration_location_name' => $user->location_name,
                'activated_at' => now(),
            ]);
            $customer->plusVerification()->create([
                'status' => 'verified',
                'proof_path' => $proofPath,
                'valid_until' => $validated['plus_valid_until'],
                'verified_by' => $user->id,
                'verified_at' => now(),
            ]);

            return $customer;
        });

        return response()->json(['ok' => true, 'customer' => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'activation_status' => $customer->activation_status,
            'registered_by' => $user->name,
            'registration_location' => $customer->registration_location_name,
        ]], 201);
    }

    public function pendingOnline(Request $request): JsonResponse
    {
        $customers = Customer::query()
            ->where('activation_status', 'pending')
            ->where('registration_location_type', 'online')
            ->with('plusVerification')
            ->latest()
            ->limit(50)
            ->get();

        return response()->json(['ok' => true, 'customers' => $customers->map(fn (Customer $customer): array => [
            'id' => $customer->travel_pass_code,
            'name' => $customer->name,
            'phone' => $customer->phone,
            'origin_city' => $customer->origin_city,
            'registered_at' => $customer->created_at->toIso8601String(),
            'proof_url' => $customer->plusVerification ? app(SupabasePrivateStorage::class)->signedUrl($customer->plusVerification->proof_path) : null,
        ])]);
    }

    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate(['q' => ['required', 'string', 'min:2', 'max:100']]);
        $query = trim($validated['q']);
        $customers = Customer::query()
            ->where(function ($builder) use ($query): void {
                $like = '%'.mb_strtolower($query).'%';
                $builder->whereRaw('LOWER(name) LIKE ?', [$like])
                    ->orWhere('phone', 'like', '%'.$query.'%')
                    ->orWhereRaw('LOWER(travel_pass_code) LIKE ?', [$like]);
            })
            ->latest()
            ->limit(20)
            ->get(['travel_pass_code', 'name', 'phone', 'activation_status', 'registration_location_name']);

        return response()->json(['ok' => true, 'customers' => $customers]);
    }

    public function verifyOnline(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'approved' => ['required', 'boolean'],
            'plus_valid_until' => ['required_if:approved,true', 'nullable', 'date', 'after_or_equal:today'],
            'review_note' => ['nullable', 'string', 'max:1000'],
        ]);
        abort_unless($customer->registration_location_type === 'online' && $customer->activation_status === 'pending', 409);
        $approved = (bool) $validated['approved'];
        $customer->plusVerification()->update([
            'status' => $approved ? 'verified' : 'rejected',
            'valid_until' => $validated['plus_valid_until'] ?? null,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
            'review_note' => $validated['review_note'] ?? null,
        ]);
        $customer->update(['activation_status' => $approved ? 'active' : 'rejected', 'activated_at' => $approved ? now() : null]);

        return response()->json(['ok' => true, 'status' => $customer->activation_status]);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'travel_pass_code' => ['required', 'string', 'max:40'],
        ]);

        $customer = Customer::query()
            ->where('travel_pass_code', strtoupper(trim($validated['travel_pass_code'])))
            ->first();

        if (! $customer) {
            throw ValidationException::withMessages([
                'travel_pass_code' => 'Kode Travel Pass tidak ditemukan.',
            ]);
        }

        if ($customer->activation_status !== 'active') {
            throw ValidationException::withMessages([
                'travel_pass_code' => $customer->activation_status === 'rejected'
                    ? 'Bukti Gojek PLUS belum sesuai. Hubungi Manpower untuk bantuan.'
                    : 'Bukti Gojek PLUS sedang menunggu verifikasi Manpower.',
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

    private function makeTravelPassCode(string $name): string
    {
        $base = strtoupper(preg_replace('/[^A-Z0-9]/', '', Str::ascii($name)) ?? 'CUSTOMER');
        $base = substr($base, 0, 28);
        for ($attempt = 0; $attempt < 100; $attempt++) {
            $code = 'TP26'.$base.Str::upper(Str::random(6));
            if (! Customer::query()->where('travel_pass_code', $code)->exists()) {
                return $code;
            }
        }

        throw new \RuntimeException('Tidak dapat membuat Kode Travel Pass unik.');
    }
}

