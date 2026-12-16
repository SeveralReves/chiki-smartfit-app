<?php

namespace Database\Factories;

use App\Enums\ReviewDecision;
use App\Models\CaseReview;
use App\Models\FitCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<CaseReview> */
class CaseReviewFactory extends Factory
{
    public function definition(): array
    {
        return [
            'fit_case_id' => FitCase::factory(),
            'reviewer_id' => User::factory()->admin()->reviewer(),
            'decision' => ReviewDecision::Insufficient,
            'notes' => 'TEST revisión sintética',
            'reviewed_at' => now(),
        ];
    }
}
