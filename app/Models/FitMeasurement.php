<?php

namespace App\Models;

use App\Enums\MeasurementQuality;
use App\Enums\MeasurementSource;
use App\Enums\ScaleMethod;
use App\Models\Concerns\BelongsToFitCase;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FitMeasurement extends Model
{
    use BelongsToFitCase, HasFactory;

    public const UPDATED_AT = null;

    protected $casts = [
        'schema_version' => 'integer',
        'source' => MeasurementSource::class,
        'scale_method' => ScaleMethod::class,
        'quality' => MeasurementQuality::class,
        'quality_flags' => 'array',
        'face_width_px' => 'decimal:3',
        'iris_distance_px' => 'decimal:3',
        'reference_length_px' => 'decimal:3',
        'reference_length_mm' => 'decimal:2',
        'estimated_width_mm' => 'decimal:2',
        'estimated_iris_mm' => 'decimal:2',
        'current_a_mm' => 'decimal:2',
        'current_dbl_mm' => 'decimal:2',
        'current_temple_mm' => 'decimal:2',
    ];
}
