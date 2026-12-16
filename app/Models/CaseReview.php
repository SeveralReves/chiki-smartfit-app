<?php

namespace App\Models;

use App\Enums\ReviewDecision;
use App\Models\Concerns\BelongsToFitCase;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaseReview extends Model
{
    use BelongsToFitCase, HasFactory;

    public $timestamps = false;

    protected $casts = [
        'decision' => ReviewDecision::class,
        'physical_face_width_mm' => 'decimal:2',
        'professional_pd_mm' => 'decimal:2',
        'candidate_a_mm' => 'decimal:2',
        'candidate_dbl_mm' => 'decimal:2',
        'candidate_temple_mm' => 'decimal:2',
        'reviewed_at' => 'immutable_datetime',
    ];

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
