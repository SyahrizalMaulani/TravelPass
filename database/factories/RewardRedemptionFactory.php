<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\RewardRedemption;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<RewardRedemption> */
class RewardRedemptionFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_id' => Customer::factory(),
            'thub_location' => fake()->randomElement(['Stasiun Bandung', 'KCIC Padalarang', 'Bandara Husein Sastranegara', 'Stasiun Kiaracondong']),
            'reward_name' => fake()->words(3, true),
            'redeemed_by' => User::factory(),
            'redeemed_at' => now(),
        ];
    }
}
