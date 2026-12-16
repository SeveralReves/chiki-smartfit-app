<?php

namespace App\Enums;

enum MeasurementQualityFlag: string
{
    case FaceMissing = 'face_missing';
    case MultipleFaces = 'multiple_faces';
    case Pose = 'pose';
    case Lighting = 'lighting';
    case Occlusion = 'occlusion';
    case ReferenceInvalid = 'reference_invalid';
    case LandmarksInsufficient = 'landmarks_insufficient';
}
