<?php

namespace App\Http\Controllers;

use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\View\View;

class MerchantController extends Controller
{
    public function show(Merchant $merchant): View
    {
        abort_unless($merchant->is_active, 404);

        return view('welcome');
    }

    public function index(): JsonResponse
    {
        $merchants = Merchant::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['code', 'name', 'title', 'region', 'category', 'promo_label', 'promo_detail', 'story', 'maps_url', 'image_url', 'logo_url']);

        return response()->json(['ok' => true, 'merchants' => $merchants]);
    }
}
