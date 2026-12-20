<?php

namespace Database\Factories;

use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Customer> */
class CustomerFactory extends Factory
{
    public function definition(): array
    {
        return [
            'travel_pass_code' => 'TP'.fake()->unique()->numerify('######'),
            'name' => fake()->name(),
            'phone' => fake()->unique()->numerify('08##########'),
            'origin_city' => fake()->city(),
            'total_stamps' => 0,
        ];
    }
}
