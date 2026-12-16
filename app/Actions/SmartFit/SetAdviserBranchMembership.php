<?php

namespace App\Actions\SmartFit;

use App\Enums\UserRole;
use App\Models\Branch;
use App\Models\FitCase;
use App\Models\RoutingRule;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class SetAdviserBranchMembership
{
    public function handle(User $actor, User $adviser, Branch $branch, bool $assigned): void
    {
        DB::transaction(function () use ($actor, $adviser, $branch, $assigned): void {
            $actor = User::query()->sharedLock()->findOrFail($actor->id);
            Gate::forUser($actor)->authorize('manage-smartfit-directory');

            $adviser = User::query()->lockForUpdate()->findOrFail($adviser->id);
            $branch = Branch::query()->sharedLock()->findOrFail($branch->id);

            if ($assigned) {
                if (! $branch->active || ! $adviser->active || $adviser->role !== UserRole::Adviser) {
                    throw ValidationException::withMessages(['adviser' => 'La asignación requiere un asesor y una sede activos.']);
                }

                $adviser->branches()->syncWithoutDetaching([$branch->id]);

                return;
            }

            $hasCases = FitCase::query()->where('branch_id', $branch->id)->where('assigned_user_id', $adviser->id)->exists();
            $hasDestinations = RoutingRule::query()->where('branch_id', $branch->id)->where('adviser_id', $adviser->id)->exists();

            if ($hasCases || $hasDestinations) {
                throw ValidationException::withMessages(['adviser' => 'Reasigna los casos y destinos del asesor antes de retirar su sede.']);
            }

            $adviser->branches()->detach($branch->id);
        }, attempts: 3);
    }
}
