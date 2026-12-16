<?php

namespace App\Data\SmartFit;

use App\Enums\FitFlow;

final readonly class FitCaseSubmission
{
    public const VERSION = 1;

    public function __construct(
        public FitFlow $flow,
        public int $cityId,
        public string $childAlias,
        public string $submissionKey,
        public string $consentVersion,
        public bool $representativeAccepted,
        public ?int $age = null,
        public ?InitialMeasurementData $measurement = null,
    ) {}
}
