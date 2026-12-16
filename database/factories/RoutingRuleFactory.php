<?php

namespace Database\Factories;

use App\Models\Branch;
use App\Models\RoutingRule;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<RoutingRule> */
class RoutingRuleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'branch_id' => Branch::factory(),
            'city_id' => fn (array $attributes) => Branch::query()->findOrFail($attributes['branch_id'])->city_id,
            'whatsapp_e164' => null,
            'active' => false,
            'priority' => 0,
        ];
    }
}
