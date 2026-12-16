<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum FitFlow: string implements HasLabel
{
    case First = 'first';
    case Renewal = 'renewal';

    public function getLabel(): string
    {
        return match ($this) {
            self::First => 'Primeros lentes',
            self::Renewal => 'Renovación',
        };
    }
}
