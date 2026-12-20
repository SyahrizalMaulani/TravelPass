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
            ['code' => 'GS-TP1', 'name' => 'Arman Hamdani Arifin', 'type' => 'gs', 'location' => 'Stasiun Kiaracondong'],
            ['code' => 'GS-TP2', 'name' => 'Abdul Soleh', 'type' => 'gs', 'location' => 'Stasiun Kiaracondong'],
            ['code' => 'GS-TP3', 'name' => 'Arif. S', 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP4', 'name' => 'Yayan w', 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP5', 'name' => 'Deden l', 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP6', 'name' => 'Dini. H', 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP7', 'name' => 'Restia', 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP8', 'name' => null, 'type' => 'gs', 'location' => 'Stasiun Bandung'],
            ['code' => 'GS-TP9', 'name' => 'A. Zaini', 'type' => 'gs', 'location' => 'KCIC Padalarang'],
            ['code' => 'GS-TP10', 'name' => 'Sani', 'type' => 'gs', 'location' => 'KCIC Padalarang'],
            ['code' => 'GS-TP11', 'name' => 'Ade nanang', 'type' => 'gs', 'location' => 'KCIC Padalarang'],
            ['code' => 'GS-TP12', 'name' => 'Arfan', 'type' => 'gs', 'location' => 'Airport Husein'],
            ['code' => 'GS-TP13', 'name' => 'Raksa', 'type' => 'gs', 'location' => 'Airport Husein'],
            ['code' => 'GS-TP14', 'name' => 'Panji', 'type' => 'gs', 'location' => 'Airport Husein'],
            ['code' => 'GS-TP15', 'name' => 'Diki', 'type' => 'gs', 'location' => 'Airport Husein'],
            ['code' => 'GS-TP16', 'name' => 'Monic', 'type' => 'gs', 'location' => 'Airport Husein'],
            ['code' => 'GS-TP17', 'name' => 'Fima', 'type' => 'gs', 'location' => 'Airport Husein'],
        ];

        foreach ($accounts as $account) {
            $pin = trim((string) config('travel_pass.manpower_pins.'.$account['code'], ''));
            $merchant = isset($account['type']) ? null : Merchant::query()->where('code', $account['code'])->first();

            if ($pin === '' || (! isset($account['type']) && ! $merchant) || empty($account['name'])) {
                continue;
            }

            User::updateOrCreate(
                ['login_code' => $account['code']],
                [
                    'name' => $account['name'],
                    'email' => null,
                    'password' => Hash::make($pin),
                    'role' => 'manpower',
                    'manpower_type' => $account['type'] ?? 'spg',
                    'merchant_id' => $merchant?->id,
                    'thub_location' => $account['location'] ?? null,
                    'location_type' => isset($account['type']) ? 'thub' : 'merchant',
                    'location_name' => $account['location'] ?? $merchant?->name,
                ],
            );
        }
    }
}
