<?php

namespace Database\Factories;

use App\Models\FrameReference;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<FrameReference> */
class FrameReferenceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'source' => 'test',
            'source_key' => 'TEST-'.Str::ulid(),
            'model' => 'TEST referencia sintética',
            'a_mm' => '52.00',
            'dbl_mm' => '18.00',
            'temple_mm' => '135.00',
            'active' => false,
            'publishable' => false,
        ];
    }
}
