<?php

namespace App\Enums;

enum ImagePurpose: string
{
    case FirstCapture = 'first_capture';
    case CurrentFrame = 'current_frame';
}
