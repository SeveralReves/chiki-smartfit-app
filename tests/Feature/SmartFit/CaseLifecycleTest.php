<?php

namespace Tests\Feature\SmartFit;

use App\Actions\SmartFit\AssignFitCase;
use App\Actions\SmartFit\CaseCodeGenerator;
use App\Actions\SmartFit\CreateFitCase;
use App\Actions\SmartFit\ReviewFitCase;
use App\Actions\SmartFit\SetAdviserBranchMembership;
use App\Data\SmartFit\CaseReviewData;
use App\Data\SmartFit\FitCaseSubmission;
use App\Data\SmartFit\InitialMeasurementData;
use App\Enums\CaseStatus;
use App\Enums\FitFlow;
use App\Enums\MeasurementQuality;
use App\Enums\MeasurementQualityFlag;
use App\Enums\MeasurementSource;
use App\Enums\ReviewDecision;
use App\Models\Branch;
use App\Models\City;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Mockery;
use Tests\TestCase;

class CaseLifecycleTest extends TestCase
{
    public function test_case_code_retries_only_its_unique_constraint_and_stores_versioned_original(): void
    {
        $existing = FitCase::factory()->create();
        $newCode = 'SF-'.str_repeat('A', 32);
        $generator = Mockery::mock(CaseCodeGenerator::class);
        $generator->shouldReceive('generate')->times(3)->andReturn($existing->case_code, $newCode, 'SF-'.str_repeat('B', 32));

        $action = new CreateFitCase($generator);
        $submission = new FitCaseSubmission(
            flow: FitFlow::First,
            cityId: $existing->city_id,
            childAlias: 'TEST caso',
            submissionKey: 'test-submission',
            consentVersion: 'test-v1',
            representativeAccepted: true,
            measurement: new InitialMeasurementData(
                source: MeasurementSource::Photo,
                quality: MeasurementQuality::Insufficient,
                algorithmVersion: 'test-v1',
                qualityFlags: [MeasurementQualityFlag::ReferenceInvalid],
            ),
        );

        $case = $action->handle($submission);

        $this->assertSame($newCode, $case->case_code);
        $this->assertMatchesRegularExpression('/^SF-[A-F0-9]{32}$/', (new CaseCodeGenerator)->generate());
        $this->assertSame(CaseStatus::PendingReview, $case->status);
        $this->assertNull($case->branch_id);
        $this->assertSame(FitCaseSubmission::VERSION, $case->submission_version);
        $this->assertSame(hash('sha256', 'test-submission'), $case->submission_key_hash);
        $this->assertSame(InitialMeasurementData::VERSION, $case->measurement->schema_version);
        $this->assertSame(['reference_invalid'], $case->measurement->quality_flags);
        $this->assertNull($case->measurement->estimated_width_mm);

        try {
            $action->handle($submission);
            $this->fail('Se esperaba que la clave duplicada fallara sin reintentar.');
        } catch (UniqueConstraintViolationException $exception) {
            $this->assertStringContainsString('fit_cases_submission_key_hash_unique', $exception->errorInfo[2]);
        }
        $this->assertDatabaseCount('fit_cases', 2);
        $this->assertDatabaseCount('fit_measurements', 1);
    }

    public function test_case_creation_requires_representative_consent_and_rolls_back_an_invalid_original(): void
    {
        $city = City::factory()->create();
        $action = app(CreateFitCase::class);
        try {
            $action->handle(new FitCaseSubmission(FitFlow::First, $city->id, 'TEST', 'test-consent', 'test-v1', false));
            $this->fail('Se esperaba un error de consentimiento.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('consent', $exception->errors());
        }

        try {
            $action->handle(new FitCaseSubmission(
                FitFlow::First, $city->id, 'TEST', 'test-scale', 'test-v1', true,
                measurement: new InitialMeasurementData(
                    source: MeasurementSource::Photo,
                    quality: MeasurementQuality::Invalid,
                    algorithmVersion: 'test-v1',
                    estimatedWidthMm: '120.00',
                ),
            ));
            $this->fail('Se esperaba que las estimaciones sin escala fueran rechazadas.');
        } catch (QueryException $exception) {
            $this->assertSame('23514', $exception->errorInfo[0]);
        }

        $this->assertDatabaseCount('fit_cases', 0);
        $this->assertDatabaseCount('fit_measurements', 0);
    }

    public function test_assignment_is_admin_only_and_validates_city_and_adviser_membership(): void
    {
        $branch = Branch::factory()->create();
        $otherCity = Branch::factory()->create();
        $sameCity = Branch::factory()->create(['city_id' => $branch->city_id]);
        $closed = Branch::factory()->create(['city_id' => $branch->city_id, 'active' => false]);
        $case = FitCase::factory()->atBranch($branch)->create();
        $admin = User::factory()->admin()->create();
        $adviser = User::factory()->adviser()->hasAttached($sameCity)->create();
        $inactive = User::factory()->adviser()->hasAttached($sameCity)->create(['active' => false]);
        $action = app(AssignFitCase::class);

        foreach ([
            [$otherCity->id, null, 'branch'],
            [$closed->id, null, 'branch'],
            [$branch->id, $adviser->id, 'adviser'],
            [$sameCity->id, $inactive->id, 'adviser'],
            [null, $adviser->id, 'adviser'],
        ] as [$branchId, $userId, $field]) {
            try {
                $action->handle($admin, $case, $branchId, $userId);
                $this->fail('Se esperaba un error de asignación.');
            } catch (ValidationException $exception) {
                $this->assertArrayHasKey($field, $exception->errors());
            }
        }

        $assigned = $action->handle($admin, $case, $sameCity->id, $adviser->id);
        $this->assertSame($adviser->id, $assigned->assigned_user_id);
        $this->assertSame($admin->id, $assigned->assigned_by_user_id);
        $this->assertNotNull($assigned->assigned_at);
        $this->assertTrue(Gate::forUser($adviser)->allows('view', $assigned));

        $this->travel(1)->minutes();
        $this->assertTrue($assigned->assigned_at->eq($action->handle($admin, $assigned, $sameCity->id, $adviser->id)->assigned_at));
        $unassigned = $action->handle($admin, $case, null);
        $this->assertNull($unassigned->branch_id);
        $this->assertNull($unassigned->assigned_user_id);
        $this->assertFalse(Gate::forUser($adviser)->allows('view', $unassigned));

        $this->expectException(AuthorizationException::class);
        $action->handle($adviser, $case, $sameCity->id, $adviser->id);
    }

    public function test_review_transitions_require_human_decision_and_leave_original_and_history_intact(): void
    {
        $branch = Branch::factory()->create();
        $case = FitCase::factory()->atBranch($branch)->create();
        $original = FitMeasurement::factory()->for($case)->create();
        $reviewer = User::factory()->adviser()->reviewer()->hasAttached($branch)->create();
        $action = app(ReviewFitCase::class);

        try {
            $action->record($reviewer, $case, new CaseReviewData(ReviewDecision::Confirmed));
            $this->fail('Se esperaba que un caso pendiente exigiera iniciar su revisión.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('status', $exception->errors());
        }
        $this->assertDatabaseCount('case_reviews', 0);

        $activeReview = $action->start($reviewer, $case);
        $this->assertSame(CaseStatus::InReview, $activeReview->status);
        $this->assertSame($reviewer->id, $activeReview->review_started_by_user_id);
        $this->assertNotNull($activeReview->review_started_at);

        $first = $action->record($reviewer, $case, new CaseReviewData(ReviewDecision::Insufficient));
        $latest = $action->record($reviewer, $case, new CaseReviewData(
            decision: ReviewDecision::Corrected,
            method: 'TEST método físico',
            physicalFaceWidthMm: '130.00',
            candidateAMm: '52.00',
            candidateDblMm: '18.00',
        ));
        $case->refresh();
        $this->assertSame(CaseStatus::Reviewed, $case->status);
        $this->assertTrue($case->currentReview->is($latest));
        $this->assertEqualsCanonicalizing([$first->id, $latest->id], $case->reviews()->pluck('id')->all());
        $this->assertSame(ReviewDecision::Insufficient, $first->fresh()->decision);
        $this->assertSame('128.40', $original->fresh()->estimated_width_mm);
        $this->assertSame('130.00', $latest->physical_face_width_mm);

        $this->expectException(ValidationException::class);
        $action->start($reviewer, $case);
    }

    public function test_admin_can_grant_and_revoke_membership_without_orphaning_assigned_cases(): void
    {
        $branch = Branch::factory()->create();
        $case = FitCase::factory()->atBranch($branch)->create();
        $admin = User::factory()->admin()->create();
        $adviser = User::factory()->adviser()->create();
        $membership = app(SetAdviserBranchMembership::class);
        $assignment = app(AssignFitCase::class);

        $this->assertFalse(Gate::forUser($adviser)->allows('view', $case));
        $membership->handle($admin, $adviser, $branch, true);
        $membership->handle($admin, $adviser, $branch, true);
        $this->assertSame(1, $adviser->branches()->count());
        $this->assertTrue(Gate::forUser($adviser)->allows('view', $case));

        $assignment->handle($admin, $case, $branch->id, $adviser->id);
        try {
            $membership->handle($admin, $adviser, $branch, false);
            $this->fail('Se esperaba que hubiera que reasignar el caso antes de retirar la sede.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('adviser', $exception->errors());
        }
        $assignment->handle($admin, $case, $branch->id);
        $membership->handle($admin, $adviser, $branch, false);
        $this->assertFalse(Gate::forUser($adviser)->allows('view', $case));

        $this->expectException(AuthorizationException::class);
        $membership->handle($adviser, $adviser, $branch, true);
    }
}
