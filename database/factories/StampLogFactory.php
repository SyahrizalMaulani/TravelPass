<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\StampLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<StampLog> */
class StampLogFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_id' => \App\Models\Customer::factory(),
            'merchant_id' => Merchant::factory(),
            'validated_by' => User::factory(),
            'validated_at' => now(),
        ];
    }
}
