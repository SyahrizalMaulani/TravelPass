<?php

namespace Database\Seeders;

use App\Models\GroundStaffPlacement;
use Illuminate\Database\Seeder;

class GroundStaffPlacementSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['code' => 'GSP-KIARA', 'name' => 'Stasiun Kiaracondong', 'sort_order' => 1],
            ['code' => 'GSP-BANDUNG', 'name' => 'Stasiun Bandung', 'sort_order' => 2],
            ['code' => 'GSP-PADALARANG', 'name' => 'KCIC Padalarang', 'sort_order' => 3],
            ['code' => 'GSP-HUSEIN', 'name' => 'Airport Husein', 'sort_order' => 4],
        ] as $placement) {
            GroundStaffPlacement::updateOrCreate(
                ['code' => $placement['code']],
                [...$placement, 'is_active' => true],
            );
        }
    }
}
