<?php

namespace App\Models;

use App\Enums\CaseStatus;
use App\Enums\FitFlow;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class FitCase extends Model
{
    use HasFactory;

    protected $hidden = ['submission_key_hash'];

    protected $attributes = ['status' => 'pending_review'];

    protected $casts = [
        'status' => CaseStatus::class,
        'flow' => FitFlow::class,
        'age' => 'integer',
        'submission_version' => 'integer',
        'consent_accepted_at' => 'immutable_datetime',
        'assigned_at' => 'immutable_datetime',
        'review_started_at' => 'immutable_datetime',
    ];

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function assignedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_user_id');
    }

    public function measurement(): HasOne
    {
        return $this->hasOne(FitMeasurement::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(CaseReview::class);
    }

    public function currentReview(): BelongsTo
    {
        return $this->belongsTo(CaseReview::class, 'current_review_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(CaseImage::class);
    }

    #[Scope]
    protected function visibleTo(Builder $query, ?User $user): void
    {
        if (! $user?->hasStaffAccess()) {
            $query->whereRaw('false');
        } elseif (! $user->isActiveAdmin()) {
            $query->whereHas('branch', fn (Builder $branches) => $branches->visibleTo($user));
        }
    }
}
