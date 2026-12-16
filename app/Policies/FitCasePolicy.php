<?php

namespace App\Policies;

use App\Models\FitCase;
use App\Models\User;

class FitCasePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasStaffAccess();
    }

    public function view(User $user, FitCase $case): bool
    {
        return FitCase::query()->visibleTo($user)->whereKey($case->id)->exists();
    }

    public function review(User $user, FitCase $case): bool
    {
        return $user->can_review_cases && $this->view($user, $case);
    }

    public function assign(User $user, FitCase $case): bool
    {
        return $user->isActiveAdmin();
    }

    public function export(User $user): bool
    {
        return $user->isActiveAdmin();
    }
}
