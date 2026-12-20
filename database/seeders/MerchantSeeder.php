<?php

namespace Database\Seeders;

use App\Models\Merchant;
use Illuminate\Database\Seeder;

class MerchantSeeder extends Seeder
{
    public function run(): void
    {
        $merchants = [
            ['code' => 'M01', 'name' => 'Kupat Tahu Gempol', 'category' => 'merchant', 'promo_label' => 'Special Price', 'sort_order' => 1],
            ['code' => 'M02', 'name' => 'Roti Macan', 'category' => 'merchant', 'promo_label' => 'Free salt bread sesame', 'sort_order' => 2],
            ['code' => 'M03', 'name' => 'Any Assembly', 'category' => 'merchant', 'promo_label' => 'Harga bundling diskon 15%', 'sort_order' => 3],
            ['code' => 'M04', 'name' => 'Festival Citylink', 'category' => 'destination', 'promo_label' => 'Voucher belanja', 'sort_order' => 4],
            ['code' => 'M05', 'name' => 'Wale Warung Lela', 'category' => 'merchant', 'promo_label' => 'Free makanan', 'sort_order' => 5],
            ['code' => 'M06', 'name' => 'Warisan Kue Oleh-Oleh', 'category' => 'merchant', 'promo_label' => 'Voucher potongan harga', 'sort_order' => 6],
            ['code' => 'M07', 'name' => 'Wahoo Waterworld', 'category' => 'destination', 'promo_label' => 'Free makanan', 'sort_order' => 7],
            ['code' => 'M08', 'name' => 'Pasar Parahyangan', 'category' => 'destination', 'promo_label' => 'Voucher belanja', 'sort_order' => 8],
        ];

        foreach ($merchants as $merchant) {
            Merchant::updateOrCreate(
                ['code' => $merchant['code']],
                [...$merchant, 'is_active' => true],
            );
        }
    }
}
