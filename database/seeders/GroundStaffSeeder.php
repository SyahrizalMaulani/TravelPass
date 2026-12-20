<?php

namespace Database\Seeders;

use App\Models\GroundStaffPlacement;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class GroundStaffSeeder extends Seeder
{
    public function run(): void
    {
        $staff = [
            ['code' => 'GS-TP1', 'name' => 'Arman Hamdani Arifin', 'placement_code' => 'GSP-KIARA'],
            ['code' => 'GS-TP2', 'name' => 'Abdul Soleh', 'placement_code' => 'GSP-KIARA'],
            ['code' => 'GS-TP3', 'name' => 'Arif. S', 'placement_code' => 'GSP-BANDUNG'],
            ['code' => 'GS-TP4', 'name' => 'Yayan w', 'placement_code' => 'GSP-BANDUNG'],
            ['code' => 'GS-TP5', 'name' => 'Deden l', 'placement_code' => 'GSP-BANDUNG'],
            ['code' => 'GS-TP6', 'name' => 'Dini. H', 'placement_code' => 'GSP-BANDUNG'],
            ['code' => 'GS-TP7', 'name' => 'Restia', 'placement_code' => 'GSP-BANDUNG'],
            ['code' => 'GS-TP9', 'name' => 'A. Zaini', 'placement_code' => 'GSP-PADALARANG'],
            ['code' => 'GS-TP10', 'name' => 'Sani', 'placement_code' => 'GSP-PADALARANG'],
            ['code' => 'GS-TP11', 'name' => 'Ade nanang', 'placement_code' => 'GSP-PADALARANG'],
            ['code' => 'GS-TP12', 'name' => 'Arfan', 'placement_code' => 'GSP-HUSEIN'],
            ['code' => 'GS-TP13', 'name' => 'Raksa', 'placement_code' => 'GSP-HUSEIN'],
            ['code' => 'GS-TP14', 'name' => 'Panji', 'placement_code' => 'GSP-HUSEIN'],
            ['code' => 'GS-TP15', 'name' => 'Diki', 'placement_code' => 'GSP-HUSEIN'],
            ['code' => 'GS-TP16', 'name' => 'Monic', 'placement_code' => 'GSP-HUSEIN'],
            ['code' => 'GS-TP17', 'name' => 'Fima', 'placement_code' => 'GSP-HUSEIN'],
        ];

        foreach ($staff as $person) {
            $pin = trim((string) config('travel_pass.manpower_pins.'.$person['code'], ''));
            $placement = GroundStaffPlacement::query()->where('code', $person['placement_code'])->first();
            if ($pin === '' || ! $placement) {
                continue;
            }

            User::updateOrCreate(
                ['login_code' => $person['code']],
                [
                    'name' => $person['name'],
                    'email' => null,
                    'password' => Hash::make($pin),
                    'role' => 'manpower',
                    'manpower_type' => 'gs',
                    'merchant_id' => null,
                    'thub_location' => $placement->name,
                    'ground_staff_placement_id' => $placement->id,
                    'location_type' => 'thub',
                    'location_name' => $placement->name,
                ],
            );
        }
    }
}
