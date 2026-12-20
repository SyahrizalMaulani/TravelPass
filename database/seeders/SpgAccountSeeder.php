<?php

namespace Database\Seeders;

use App\Models\Merchant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SpgAccountSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            ['code' => 'M01', 'name' => 'Shafira'],
            ['code' => 'M02', 'name' => 'Abel'],
            ['code' => 'M03', 'name' => 'Anggun'],
            ['code' => 'M04', 'name' => 'SPG Festlink'],
            ['code' => 'M05', 'name' => 'Diah'],
            ['code' => 'M06', 'name' => 'Bani'],
            ['code' => 'M07', 'name' => 'Aisya'],
            ['code' => 'M08', 'name' => 'Alika'],
        ];

        foreach ($accounts as $account) {
            $pin = trim((string) config('travel_pass.manpower_pins.'.$account['code'], ''));
            $merchant = Merchant::query()->where('code', $account['code'])->first();

            if ($pin === '' || ! $merchant) {
                continue;
            }

            User::updateOrCreate(
                ['login_code' => $account['code']],
                [
                    'name' => $account['name'],
                    'email' => null,
                    'password' => Hash::make($pin),
                    'role' => 'manpower',
                    'manpower_type' => 'spg',
                    'merchant_id' => $merchant?->id,
                    'thub_location' => null,
                    'ground_staff_placement_id' => null,
                    'location_type' => 'merchant',
                    'location_name' => $merchant->name,
                ],
            );
        }
    }
}
