<?php

namespace App\Enums;

enum MeasurementQuality: string
{
    case Valid = 'valid';
    case Invalid = 'invalid';
    case Insufficient = 'insufficient';
}
