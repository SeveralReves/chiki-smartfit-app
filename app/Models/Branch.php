<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Branch extends Model
{
    use HasFactory;

    protected $fillable = ['city_id', 'name', 'active'];

    protected $casts = ['active' => 'boolean'];

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class);
    }

    public function fitCases(): HasMany
    {
        return $this->hasMany(FitCase::class);
    }

    #[Scope]
    protected function visibleTo(Builder $query, ?User $user): void
    {
        if (! $user?->hasStaffAccess()) {
            $query->whereRaw('false');
        } elseif (! $user->isActiveAdmin()) {
            $query->where('branches.active', true)
                ->whereHas('users', fn (Builder $users) => $users->whereKey($user->id));
        }
    }
}
