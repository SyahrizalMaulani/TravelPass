<?php

namespace App\Http\Controllers;

use App\Models\Merchant;
use Illuminate\Http\JsonResponse;

class MerchantController extends Controller
{
    public function index(): JsonResponse
    {
        $merchants = Merchant::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['code', 'name', 'category', 'promo_label', 'story', 'image_url', 'logo_url']);

        return response()->json(['ok' => true, 'merchants' => $merchants]);
    }
}
