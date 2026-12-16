<?php

namespace Database\Factories;

use App\Data\SmartFit\InitialMeasurementData;
use App\Enums\MeasurementQuality;
use App\Enums\MeasurementSource;
use App\Enums\ScaleMethod;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<FitMeasurement> */
class FitMeasurementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'fit_case_id' => FitCase::factory(),
            ...(new InitialMeasurementData(
                source: MeasurementSource::Photo,
                quality: MeasurementQuality::Valid,
                scaleMethod: ScaleMethod::PhysicalReference,
                algorithmVersion: 'test-v1',
                faceWidthPx: '300.000',
                referenceLengthPx: '200.000',
                referenceLengthMm: '85.60',
                estimatedWidthMm: '128.40',
            ))->attributes(),
        ];
    }
}
