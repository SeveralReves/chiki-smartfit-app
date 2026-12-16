<?php

namespace Database\Factories;

use App\Actions\SmartFit\CaseCodeGenerator;
use App\Data\SmartFit\FitCaseSubmission;
use App\Enums\FitFlow;
use App\Models\Branch;
use App\Models\City;
use App\Models\FitCase;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<FitCase> */
class FitCaseFactory extends Factory
{
    public function definition(): array
    {
        return [
            'case_code' => app(CaseCodeGenerator::class)->generate(),
            'flow' => FitFlow::First,
            'child_alias' => 'TEST caso sintético',
            'city_id' => City::factory(),
            'submission_version' => FitCaseSubmission::VERSION,
            'submission_key_hash' => bin2hex(random_bytes(32)),
            'consent_version' => 'test-v1',
            'consent_accepted_at' => now(),
        ];
    }

    public function atBranch(Branch $branch): static
    {
        return $this->for($branch)->state(['city_id' => $branch->city_id]);
    }
}
