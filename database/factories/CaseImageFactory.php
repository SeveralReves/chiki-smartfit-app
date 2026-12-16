<?php

namespace Database\Factories;

use App\Enums\ImagePurpose;
use App\Models\CaseImage;
use App\Models\FitCase;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<CaseImage> */
class CaseImageFactory extends Factory
{
    public function definition(): array
    {
        return [
            'fit_case_id' => FitCase::factory(),
            'disk' => 'smartfit-private',
            'storage_key' => bin2hex(random_bytes(16)).'.png',
            'mime' => 'image/png',
            'size_bytes' => 100,
            'purpose' => ImagePurpose::FirstCapture,
        ];
    }
}
