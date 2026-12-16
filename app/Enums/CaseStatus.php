<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum CaseStatus: string implements HasLabel
{
    case PendingReview = 'pending_review';
    case InReview = 'in_review';
    case Reviewed = 'reviewed';

    public function getLabel(): string
    {
        return match ($this) {
            self::PendingReview => 'Pendiente de revisión',
            self::InReview => 'En revisión',
            self::Reviewed => 'Revisado',
        };
    }
}
