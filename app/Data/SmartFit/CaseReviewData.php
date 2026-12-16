<?php

namespace App\Data\SmartFit;

use App\Enums\ReviewDecision;

final readonly class CaseReviewData
{
    public function __construct(
        public ReviewDecision $decision,
        public ?string $method = null,
        public ?string $physicalFaceWidthMm = null,
        public ?string $professionalPdMm = null,
        public ?string $candidateAMm = null,
        public ?string $candidateDblMm = null,
        public ?string $candidateTempleMm = null,
        public ?string $recommendation = null,
        public ?string $notes = null,
    ) {}
}
