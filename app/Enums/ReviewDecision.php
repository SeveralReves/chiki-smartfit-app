<?php

namespace App\Enums;

enum ReviewDecision: string
{
    case Confirmed = 'confirmed';
    case Corrected = 'corrected';
    case Insufficient = 'insufficient';
}
