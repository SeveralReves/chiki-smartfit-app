<?php

namespace App\Policies;

use App\Models\CaseImage;
use App\Models\User;

class CaseImagePolicy
{
    public function view(User $user, CaseImage $image): bool
    {
        return CaseImage::query()->visibleTo($user)->whereKey($image->id)
            ->where('retention_until', '>', now())->exists();
    }
}
