<?php

namespace App\Data\SmartFit;

use App\Enums\MeasurementQuality;
use App\Enums\MeasurementQualityFlag;
use App\Enums\MeasurementSource;
use App\Enums\ScaleMethod;

final readonly class InitialMeasurementData
{
    public const VERSION = 1;

    /** @param list<MeasurementQualityFlag> $qualityFlags */
    public function __construct(
        public MeasurementSource $source,
        public MeasurementQuality $quality,
        public ScaleMethod $scaleMethod = ScaleMethod::None,
        public ?string $algorithmVersion = null,
        public array $qualityFlags = [],
        public ?string $faceWidthPx = null,
        public ?string $irisDistancePx = null,
        public ?string $referenceLengthPx = null,
        public ?string $referenceLengthMm = null,
        public ?string $estimatedWidthMm = null,
        public ?string $estimatedIrisMm = null,
        public ?string $currentAMm = null,
        public ?string $currentDblMm = null,
        public ?string $currentTempleMm = null,
    ) {}

    public function attributes(): array
    {
        return [
            'schema_version' => self::VERSION,
            'source' => $this->source,
            'quality' => $this->quality,
            'scale_method' => $this->scaleMethod,
            'algorithm_version' => $this->algorithmVersion,
            'quality_flags' => array_map(fn (MeasurementQualityFlag $flag) => $flag->value, $this->qualityFlags),
            'face_width_px' => $this->faceWidthPx,
            'iris_distance_px' => $this->irisDistancePx,
            'reference_length_px' => $this->referenceLengthPx,
            'reference_length_mm' => $this->referenceLengthMm,
            'estimated_width_mm' => $this->estimatedWidthMm,
            'estimated_iris_mm' => $this->estimatedIrisMm,
            'current_a_mm' => $this->currentAMm,
            'current_dbl_mm' => $this->currentDblMm,
            'current_temple_mm' => $this->currentTempleMm,
        ];
    }
}
