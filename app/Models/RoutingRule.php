<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RoutingRule extends Model
{
    use HasFactory;

    protected $fillable = ['city_id', 'branch_id', 'adviser_id', 'whatsapp_e164', 'active', 'priority'];

    protected $hidden = ['whatsapp_e164'];

    protected $casts = ['active' => 'boolean', 'priority' => 'integer'];
}
