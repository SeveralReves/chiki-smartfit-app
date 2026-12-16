<?php

namespace App\Models;

use App\Enums\ImagePurpose;
use App\Models\Concerns\BelongsToFitCase;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CaseImage extends Model
{
    use BelongsToFitCase, HasFactory;

    public const UPDATED_AT = null;

    protected $hidden = ['disk', 'storage_key'];

    protected $casts = [
        'purpose' => ImagePurpose::class,
        'size_bytes' => 'integer',
        'retention_until' => 'immutable_datetime',
    ];
}
