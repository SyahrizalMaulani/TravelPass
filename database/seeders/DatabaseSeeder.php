<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            MerchantSeeder::class,
            GroundStaffPlacementSeeder::class,
            SpgAccountSeeder::class,
            GroundStaffSeeder::class,
            AdminAccountSeeder::class,
        ]);
    }
}
