<?php

namespace App\Actions\SmartFit;

use App\Enums\UserRole;
use App\Models\Branch;
use App\Models\FitCase;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class AssignFitCase
{
    public function handle(User $actor, FitCase $case, ?int $branchId, ?int $adviserId = null): FitCase
    {
        return DB::transaction(function () use ($actor, $case, $branchId, $adviserId): FitCase {
            $actor = User::query()->sharedLock()->findOrFail($actor->id);
            Gate::forUser($actor)->authorize('assign', $case);

            $current = FitCase::query()->lockForUpdate()->findOrFail($case->id);
            $branch = $branchId === null ? null : Branch::query()->sharedLock()->find($branchId);

            if ($branchId !== null && (! $branch?->active || $branch->city_id !== $current->city_id)) {
                throw ValidationException::withMessages(['branch' => 'Selecciona una sede activa de la ciudad del caso.']);
            }

            if ($adviserId !== null) {
                $adviser = $branch?->users()->where('users.active', true)
                    ->where('users.role', UserRole::Adviser)->sharedLock()->find($adviserId);

                if (! $adviser) {
                    throw ValidationException::withMessages(['adviser' => 'Selecciona un asesor activo asignado a la sede.']);
                }
            }

            if ($current->branch_id === $branchId && $current->assigned_user_id === $adviserId) {
                return $current;
            }

            $current->forceFill([
                'branch_id' => $branchId,
                'assigned_user_id' => $adviserId,
                'assigned_by_user_id' => $actor->id,
                'assigned_at' => now(),
            ])->save();

            return $current;
        });
    }
}
