<?php

namespace App\Models\Concerns;

use App\Models\FitCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait BelongsToFitCase
{
    public function fitCase(): BelongsTo
    {
        return $this->belongsTo(FitCase::class);
    }

    #[Scope]
    protected function visibleTo(Builder $query, ?User $user): void
    {
        $query->whereHas('fitCase', fn (Builder $cases) => $cases->visibleTo($user));
    }
}
