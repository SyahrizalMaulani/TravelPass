<?php

namespace Database\Factories;

use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Merchant> */
class MerchantFactory extends Factory
{
    public function definition(): array
    {
        return [
            'code' => 'M'.fake()->unique()->numerify('##'),
            'name' => fake()->company(),
            'category' => 'merchant',
            'promo_label' => fake()->sentence(3),
            'is_active' => true,
            'sort_order' => fake()->numberBetween(1, 8),
        ];
    }
}
