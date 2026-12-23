<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminAccountSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }

        User::query()->updateOrCreate(
            ['login_code' => 'ADMIN'],
            [
                'name' => 'ADMIN',
                'email' => 'admin@travelpass.local',
                'password' => '@dM1nTp',
                'role' => 'admin',
                'manpower_type' => null,
                'merchant_id' => null,
                'ground_staff_placement_id' => null,
                'location_type' => 'admin',
                'location_name' => 'Travel Pass Admin',
                'is_active' => true,
            ],
        );
    }
}
