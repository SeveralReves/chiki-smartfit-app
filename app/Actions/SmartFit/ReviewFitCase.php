<?php

namespace App\Actions\SmartFit;

use App\Data\SmartFit\CaseReviewData;
use App\Enums\CaseStatus;
use App\Models\CaseReview;
use App\Models\FitCase;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class ReviewFitCase
{
    public function start(User $actor, FitCase $case): FitCase
    {
        return DB::transaction(function () use ($actor, $case): FitCase {
            $current = $this->lockForReview($actor, $case);

            if ($current->status !== CaseStatus::PendingReview) {
                throw ValidationException::withMessages(['status' => 'El caso debe estar pendiente para iniciar su revisión.']);
            }

            $current->forceFill([
                'status' => CaseStatus::InReview,
                'review_started_by_user_id' => $actor->id,
                'review_started_at' => now(),
            ])->save();

            return $current;
        });
    }

    public function record(User $actor, FitCase $case, CaseReviewData $data): CaseReview
    {
        return DB::transaction(function () use ($actor, $case, $data): CaseReview {
            $current = $this->lockForReview($actor, $case);

            if ($current->status === CaseStatus::PendingReview) {
                throw ValidationException::withMessages(['status' => 'Inicia la revisión antes de registrar una decisión.']);
            }

            $review = (new CaseReview)->forceFill([
                'reviewer_id' => $actor->id,
                'decision' => $data->decision,
                'method' => $data->method,
                'physical_face_width_mm' => $data->physicalFaceWidthMm,
                'professional_pd_mm' => $data->professionalPdMm,
                'candidate_a_mm' => $data->candidateAMm,
                'candidate_dbl_mm' => $data->candidateDblMm,
                'candidate_temple_mm' => $data->candidateTempleMm,
                'recommendation' => $data->recommendation,
                'notes' => $data->notes,
                'reviewed_at' => now(),
            ]);
            $current->reviews()->save($review);

            $current->forceFill([
                'current_review_id' => $review->id,
                'status' => CaseStatus::Reviewed,
            ])->save();

            return $review;
        });
    }

    private function lockForReview(User $actor, FitCase $case): FitCase
    {
        $currentActor = User::query()->sharedLock()->findOrFail($actor->id);
        $current = FitCase::query()->lockForUpdate()->findOrFail($case->id);

        if (! $currentActor->isActiveAdmin()) {
            $current->branch()->visibleTo($currentActor)->sharedLock()->first();
            $currentActor->branches()->whereKey($current->branch_id)->sharedLock()->first();
        }

        Gate::forUser($currentActor)->authorize('review', $current);

        return $current;
    }
}
