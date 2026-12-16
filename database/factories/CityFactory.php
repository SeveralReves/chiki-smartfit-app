<?php

namespace Database\Factories;

use App\Models\City;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<City> */
class CityFactory extends Factory
{
    public function definition(): array
    {
        return ['name' => 'TEST ciudad '.Str::ulid(), 'active' => true];
    }
}
