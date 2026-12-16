<?php

namespace Tests\Feature\SmartFit;

use App\Actions\SmartFit\AssignFitCase;
use App\Actions\SmartFit\ReviewFitCase;
use App\Enums\CaseStatus;
use App\Filament\Resources\FitCases\Pages\ListFitCases;
use App\Filament\Resources\FitCases\Pages\ViewFitCase;
use App\Models\Branch;
use App\Models\CaseImage;
use App\Models\CaseReview;
use App\Models\City;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use App\Models\User;
use Filament\Actions\Testing\TestAction;
use Filament\Facades\Filament;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\Gate;
use Livewire\Livewire;
use Tests\TestCase;

class CaseAuthorizationTest extends TestCase
{
    public function test_t09_panel_listing_and_direct_access_follow_assigned_active_branches(): void
    {
        $city = City::factory()->create();
        $branchA = Branch::factory()->for($city)->create();
        $branchB = Branch::factory()->for($city)->create();
        $closed = Branch::factory()->for($city)->create(['active' => false]);
        $caseA = FitCase::factory()->atBranch($branchA)->create();
        $caseB = FitCase::factory()->atBranch($branchB)->create();
        $unassigned = FitCase::factory()->for($city)->create();
        $historical = FitCase::factory()->atBranch($closed)->create();

        $admin = User::factory()->admin()->create();
        $adviserA = User::factory()->adviser()->hasAttached($branchA)->create();
        $adviserB = User::factory()->adviser()->hasAttached($branchB)->create();
        $multi = User::factory()->adviser()->hasAttached($branchA)->hasAttached($branchB)->hasAttached($closed)->create();
        $inactive = User::factory()->adviser()->hasAttached($branchA)->create(['active' => false]);
        $noBranches = User::factory()->adviser()->create();
        $all = collect([$caseA, $caseB, $unassigned, $historical]);

        $this->get($this->detailUrl($caseA))->assertRedirect(route('filament.admin.auth.login'));
        $this->assertSame(0, FitCase::query()->visibleTo(null)->count());

        foreach ([
            [$admin, $all],
            [$adviserA, collect([$caseA])],
            [$adviserB, collect([$caseB])],
            [$multi, collect([$caseA, $caseB])],
            [$noBranches, collect()],
        ] as [$user, $expected]) {
            $this->actingAs($user);
            $this->get(route('filament.admin.resources.fit-cases.index'))->assertOk();
            $this->assertEqualsCanonicalizing(
                $expected->pluck('id')->all(),
                FitCase::query()->visibleTo($user)->pluck('id')->all(),
            );

            Livewire::test(ListFitCases::class)
                ->assertCanSeeTableRecords($expected)
                ->assertCanNotSeeTableRecords($all->diff($expected));

            foreach ($all as $case) {
                $allowed = $expected->contains($case);
                $this->get($this->detailUrl($case))->assertStatus($allowed ? 200 : 404);
                $this->assertSame($allowed, Gate::forUser($user)->allows('view', $case));
            }
        }

        $this->actingAs($adviserA);
        Livewire::test(ListFitCases::class)
            ->searchTable($caseB->case_code)
            ->assertCanNotSeeTableRecords([$caseA, $caseB]);
        $this->get(route('filament.admin.resources.fit-cases.view', ['record' => $caseA->case_code]))->assertNotFound();
        $this->get(route('filament.admin.resources.fit-cases.view', ['record' => '9223372036854775808']))->assertNotFound();

        $this->actingAs($inactive);
        $this->get(route('filament.admin.resources.fit-cases.index'))->assertForbidden();
        $this->get($this->detailUrl($caseA))->assertForbidden();
        $this->assertFalse(Gate::forUser($inactive)->allows('view', $caseA));
        $this->assertSame(0, FitCase::query()->visibleTo($inactive)->count());
    }

    public function test_t09_related_queries_preserve_scope_and_protected_metadata(): void
    {
        $city = City::factory()->create();
        $branchA = Branch::factory()->for($city)->create();
        $branchB = Branch::factory()->for($city)->create();
        $adviser = User::factory()->adviser()->hasAttached($branchA)->create();
        $admin = User::factory()->admin()->create();
        $caseA = FitCase::factory()->atBranch($branchA)->create();
        $caseB = FitCase::factory()->atBranch($branchB)->create();
        $unassigned = FitCase::factory()->for($city)->create();
        foreach ([$caseA, $caseB, $unassigned] as $case) {
            FitMeasurement::factory()->for($case)->create();
            CaseReview::factory()->for($case)->create();
            CaseImage::factory()->for($case)->create(['retention_until' => now()->addDay()]);
        }

        $result = City::query()->with([
            'branches' => fn ($query) => $query->visibleTo($adviser)->withCount('fitCases'),
            'fitCases' => fn ($query) => $query->visibleTo($adviser)->withCount('images'),
        ])->findOrFail($city->id);

        $this->assertSame([$branchA->id], $result->branches->modelKeys());
        $this->assertSame(1, $result->branches->sole()->fit_cases_count);
        $this->assertSame([$caseA->id], $result->fitCases->modelKeys());
        $this->assertSame(1, $result->fitCases->sole()->images_count);

        foreach ([FitMeasurement::class, CaseReview::class, CaseImage::class] as $related) {
            $this->assertSame([$caseA->id], $related::query()->visibleTo($adviser)->pluck('fit_case_id')->all());
            $this->assertSame(3, $related::query()->visibleTo($admin)->count());
        }
        $this->assertSame(0, $caseB->images()->visibleTo($adviser)->count());
        $imageA = $caseA->images()->sole();
        $this->assertTrue(Gate::forUser($adviser)->allows('view', $imageA));
        $this->assertFalse(Gate::forUser($adviser)->allows('view', $caseB->images()->sole()));
        $this->assertArrayNotHasKey('storage_key', $imageA->toArray());
        $this->travel(2)->days();
        $this->assertFalse(Gate::forUser($admin)->allows('view', $imageA));
        $this->assertFalse(Gate::forUser($adviser)->allows('export', FitCase::class));
        $this->assertTrue(Gate::forUser($admin)->allows('export', FitCase::class));
        $this->assertFalse(Gate::forUser($adviser)->allows('manage-smartfit-directory'));
        $this->assertTrue(Gate::forUser($admin)->allows('manage-smartfit-directory'));
    }

    public function test_review_action_requires_professional_flag_and_is_reauthorized_after_reassignment(): void
    {
        $branchA = Branch::factory()->create();
        $branchB = Branch::factory()->create(['city_id' => $branchA->city_id]);
        $case = FitCase::factory()->atBranch($branchA)->create();
        $another = FitCase::factory()->atBranch($branchA)->create();
        $admin = User::factory()->admin()->create();
        $adviser = User::factory()->adviser()->hasAttached($branchA)->create();
        $professional = User::factory()->adviser()->reviewer()->hasAttached($branchA)->create();

        Filament::setCurrentPanel(Filament::getPanel('admin'));
        $this->actingAs($adviser);
        Livewire::test(ViewFitCase::class, ['record' => (string) $case->id])
            ->assertActionHidden(TestAction::make('startReview'));

        $this->actingAs($professional);
        Livewire::test(ViewFitCase::class, ['record' => (string) $another->id])
            ->assertActionVisible(TestAction::make('startReview'))
            ->callAction(TestAction::make('startReview'))
            ->assertHasNoActionErrors()
            ->assertSee('En revisión');
        $this->assertSame(CaseStatus::InReview, $another->fresh()->status);

        $component = Livewire::test(ViewFitCase::class, ['record' => (string) $case->id])
            ->mountAction(TestAction::make('startReview'));
        app(AssignFitCase::class)->handle($admin, $case, $branchB->id);
        $component->callMountedAction()->assertNotFound();
        $this->assertSame(CaseStatus::PendingReview, $case->fresh()->status);

        $this->expectException(AuthorizationException::class);
        app(ReviewFitCase::class)->start($professional, $case);
    }

    private function detailUrl(FitCase $case): string
    {
        return route('filament.admin.resources.fit-cases.view', ['record' => $case->id]);
    }
}
