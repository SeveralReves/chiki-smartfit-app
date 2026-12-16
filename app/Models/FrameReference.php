<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FrameReference extends Model
{
    use HasFactory;

    protected $fillable = [
        'source', 'source_key', 'model', 'variant', 'a_mm', 'dbl_mm', 'temple_mm',
        'actual_width_mm', 'active', 'publishable', 'public_url', 'source_updated_at',
    ];

    protected $casts = [
        'a_mm' => 'decimal:2',
        'dbl_mm' => 'decimal:2',
        'temple_mm' => 'decimal:2',
        'actual_width_mm' => 'decimal:2',
        'active' => 'boolean',
        'publishable' => 'boolean',
        'source_updated_at' => 'immutable_datetime',
    ];

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('active', true)->where('publishable', true);
    }
}
