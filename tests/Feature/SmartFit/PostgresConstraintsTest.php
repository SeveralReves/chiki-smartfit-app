<?php

namespace Tests\Feature\SmartFit;

use App\Models\Branch;
use App\Models\CaseImage;
use App\Models\CaseReview;
use App\Models\City;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use App\Models\FrameReference;
use App\Models\RoutingRule;
use App\Models\User;
use Closure;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PostgresConstraintsTest extends TestCase
{
    public function test_foreign_keys_keep_case_and_route_assignments_inside_their_city_and_membership(): void
    {
        $branch = Branch::factory()->create();
        $otherCity = City::factory()->create();
        $user = User::factory()->adviser()->create();

        $this->rejects('23503', fn () => FitCase::factory()->atBranch($branch)->create(['city_id' => $otherCity->id]));
        $this->rejects('23503', fn () => FitCase::factory()->atBranch($branch)->create(['assigned_user_id' => $user->id]));
        $this->rejects('23514', fn () => FitCase::factory()->for($otherCity)->create(['assigned_user_id' => $user->id]));
        $this->rejects('23503', fn () => RoutingRule::factory()->create(['branch_id' => $branch->id, 'adviser_id' => $user->id]));
        $this->rejects('23503', fn () => RoutingRule::factory()->create(['branch_id' => $branch->id, 'city_id' => $otherCity->id]));

        $branch->users()->attach($user);
        FitCase::factory()->atBranch($branch)->create(['assigned_user_id' => $user->id]);
        $this->rejects('23505', fn () => $branch->users()->attach($user));
        $this->rejects('23503', fn () => $branch->users()->detach($user));
        $this->rejects('23503', fn () => $branch->delete());
        $this->rejects('23503', fn () => CaseImage::factory()->create(['fit_case_id' => PHP_INT_MAX]));
    }

    public function test_directory_uniqueness_dimensions_and_safe_defaults_are_enforced(): void
    {
        $branch = Branch::factory()->create();
        $this->rejects('23505', fn () => Branch::factory()->create(['city_id' => $branch->city_id, 'name' => $branch->name]));
        $this->rejects('23505', fn () => City::factory()->create(['name' => $branch->city->name]));
        $this->rejects('23514', fn () => RoutingRule::factory()->create(['branch_id' => $branch->id, 'active' => true]));
        $this->rejects('23514', fn () => RoutingRule::factory()->create(['branch_id' => $branch->id, 'whatsapp_e164' => 'TEST']));
        RoutingRule::factory()->create(['branch_id' => $branch->id]);
        $this->rejects('23505', fn () => RoutingRule::factory()->create(['branch_id' => $branch->id]));

        $frame = FrameReference::factory()->create();
        $this->rejects('23505', fn () => FrameReference::factory()->create(['source_key' => $frame->source_key]));
        $this->rejects('23514', fn () => FrameReference::factory()->create(['actual_width_mm' => 0]));
        $this->rejects('23514', fn () => FrameReference::factory()->create(['a_mm' => 'NaN']));
        $this->assertSame(0, FrameReference::query()->published()->count());

        $legacy = User::factory()->create()->refresh();
        $this->assertNull($legacy->role);
        $this->assertFalse($legacy->active);
        $this->rejects('23514', fn () => DB::table('users')->where('id', $legacy->id)->update(['role' => 'owner', 'active' => true]));
        $this->rejects('23514', fn () => User::factory()->create(['active' => true]));
    }

    public function test_database_protects_private_images_and_immutable_original_and_review(): void
    {
        $case = FitCase::factory()->create();
        $otherReview = CaseReview::factory()->create();
        $this->rejects('23514', fn () => FitMeasurement::factory()->for($case)->create(['reference_length_px' => null]));
        $this->rejects('23514', fn () => FitMeasurement::factory()->for($case)->create(['quality_flags' => ['raw_landmarks']]));
        $original = FitMeasurement::factory()->for($case)->create();
        $this->rejects('23505', fn () => FitMeasurement::factory()->for($case)->create());
        $this->rejects('23514', fn () => DB::table('fit_measurements')->where('id', $original->id)->update(['estimated_width_mm' => 130]));

        $this->rejects('23514', fn () => CaseReview::factory()->for($case)->create(['physical_face_width_mm' => '130.00']));
        $review = CaseReview::factory()->for($case)->create();
        $this->rejects('23514', fn () => DB::table('case_reviews')->where('id', $review->id)->update(['decision' => 'corrected']));

        $reviewed = [
            'status' => 'reviewed',
            'review_started_by_user_id' => $review->reviewer_id,
            'review_started_at' => now(),
        ];
        $this->rejects('23514', fn () => DB::table('fit_cases')->where('id', $case->id)->update($reviewed));
        $this->rejects('23503', fn () => DB::table('fit_cases')->where('id', $case->id)->update($reviewed + ['current_review_id' => $otherReview->id]));

        $this->rejects('23514', fn () => CaseImage::factory()->for($case)->create(['disk' => 'public']));
        $this->rejects('23514', fn () => CaseImage::factory()->for($case)->create(['storage_key' => '../private.png']));
        $this->rejects('23514', fn () => CaseImage::factory()->for($case)->create(['mime' => 'video/mp4']));
        CaseImage::factory()->for($case)->create();
        $this->rejects('23505', fn () => CaseImage::factory()->for($case)->create());
        $this->rejects('23503', fn () => $case->delete());
        $this->assertFalse(Storage::disk('smartfit-private')->providesTemporaryUrls());
    }

    private function rejects(string $state, Closure $operation): void
    {
        try {
            DB::transaction($operation);
            $this->fail("Se esperaba un error PostgreSQL con SQLSTATE {$state}.");
        } catch (QueryException $exception) {
            $this->assertSame($state, $exception->errorInfo[0], $exception->errorInfo[2]);
        }
    }
}
