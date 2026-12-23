<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\GroundStaffPlacement;
use App\Models\Merchant;
use App\Models\StampLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class AdminController extends Controller
{
    public function loginPage(): View
    {
        return view('welcome');
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'login_code' => ['required', 'string', 'max:30'],
            'password' => ['required', 'string', 'max:100'],
        ]);
        if (! Auth::attempt([
            'login_code' => strtoupper(trim($validated['login_code'])),
            'password' => $validated['password'],
            'role' => 'admin',
        ])) {
            return response()->json(['ok' => false, 'message' => 'Kode admin atau password tidak sesuai.'], 422);
        }
        $request->session()->regenerate();

        return response()->json(['ok' => true, 'redirect' => route('admin.dashboard')]);
    }

    public function session(Request $request): JsonResponse
    {
        return response()->json(['ok' => true, 'admin' => ['id' => $request->user()->id, 'name' => $request->user()->name]]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true]);
    }

    public function dashboard(): JsonResponse
    {
        $spgRegistrations = DB::table('customers')
            ->join('users', 'users.id', '=', 'customers.registered_by')
            ->where('users.role', 'manpower')->where('users.manpower_type', 'spg')
            ->whereDate('customers.created_at', today())
            ->select('users.id', 'users.login_code', 'users.name')
            ->selectRaw('COUNT(customers.id) as registrations_today')
            ->groupBy('users.id', 'users.login_code', 'users.name')
            ->orderByDesc('registrations_today')->get();

        $visitsBySpg = DB::table('stamp_logs')
            ->join('users', 'users.id', '=', 'stamp_logs.validated_by')
            ->where('users.manpower_type', 'spg')->whereDate('stamp_logs.validated_at', today())
            ->select('users.id', 'users.login_code', 'users.name')
            ->selectRaw('COUNT(stamp_logs.id) as visits_today')
            ->groupBy('users.id', 'users.login_code', 'users.name')
            ->orderByDesc('visits_today')->get();

        $topMerchants = DB::table('stamp_logs')
            ->join('merchants', 'merchants.id', '=', 'stamp_logs.merchant_id')
            ->whereDate('stamp_logs.validated_at', today())
            ->select('merchants.code', 'merchants.name')
            ->selectRaw('COUNT(stamp_logs.id) as visits_today')
            ->groupBy('merchants.id', 'merchants.code', 'merchants.name')
            ->orderByDesc('visits_today')->limit(8)->get();

        $manpower = User::query()->where('role', 'manpower')
            ->select(['id', 'name', 'login_code', 'manpower_type', 'merchant_id', 'ground_staff_placement_id', 'location_type', 'location_name', 'is_active'])
            ->with(['merchant:id,code,name', 'groundStaffPlacement:id,code,name'])
            ->orderBy('manpower_type')->orderBy('login_code')->get();

        return response()->json(['ok' => true, 'dashboard' => [
            'registrations_today' => Customer::query()->whereDate('created_at', today())->count(),
            'pending_online' => Customer::query()->where('registration_location_type', 'online')->where('activation_status', 'pending')->count(),
            'visits_today' => StampLog::query()->whereDate('validated_at', today())->count(),
            'registrations_by_spg' => $spgRegistrations,
            'visits_by_spg' => $visitsBySpg,
            'top_merchants' => $topMerchants,
            'merchants' => Merchant::query()->where('is_active', true)->orderBy('sort_order')->get(['code', 'name']),
            'placements' => GroundStaffPlacement::query()->orderBy('name')->get(['code', 'name']),
            'manpower' => $manpower,
        ]]);
    }

    public function storeManpower(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'login_code' => ['required', 'string', 'max:30', Rule::unique('users', 'login_code')],
            'manpower_type' => ['required', Rule::in(['spg', 'gs'])],
            'placement_code' => ['required', 'string', 'max:30'],
            'pin' => ['required', 'string', 'min:4', 'max:100'],
        ]);
        $type = $validated['manpower_type'];
        $placement = $type === 'spg'
            ? Merchant::query()->where('code', $validated['placement_code'])->firstOrFail()
            : GroundStaffPlacement::query()->where('code', $validated['placement_code'])->firstOrFail();
        $user = User::query()->create([
            'name' => trim($validated['name']), 'email' => null,
            'login_code' => strtoupper(trim($validated['login_code'])),
            'password' => $validated['pin'], 'role' => 'manpower', 'manpower_type' => $type,
            'merchant_id' => $type === 'spg' ? $placement->id : null,
            'ground_staff_placement_id' => $type === 'gs' ? $placement->id : null,
            'location_type' => $type === 'spg' ? 'merchant' : 't-hub',
            'location_name' => $placement->name, 'is_active' => true,
        ]);

        return response()->json(['ok' => true, 'user' => [
            'id' => $user->id, 'name' => $user->name, 'login_code' => $user->login_code,
            'manpower_type' => $user->manpower_type, 'location_name' => $user->location_name,
            'is_active' => $user->is_active,
        ]], 201);
    }

    public function updateManpower(Request $request, User $user): JsonResponse
    {
        abort_unless($user->role === 'manpower', 404);
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:255'],
            'pin' => ['sometimes', 'required', 'string', 'min:4', 'max:100'],
            'is_active' => ['sometimes', 'required', 'boolean'],
        ]);
        if (isset($validated['pin'])) {
            $user->password = $validated['pin'];
            unset($validated['pin']);
        }
        $user->fill($validated)->save();

        return response()->json(['ok' => true]);
    }
}
