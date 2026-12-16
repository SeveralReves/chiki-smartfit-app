<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class BootstrapTest extends TestCase
{
    public function test_home_renders_both_journeys_from_blade(): void
    {
        $this->withoutVite()
            ->get('/')
            ->assertOk()
            ->assertSee('Chiki SmartFit')
            ->assertSee('Pequeños lentes.')
            ->assertSee(route('smartfit.wizard', ['journey' => 'primeros-lentes']), false)
            ->assertSee(route('smartfit.wizard', ['journey' => 'renovacion']), false)
            ->assertDontSee('data-island=', false)
            ->assertDontSee('Modo presentación');
    }

    public function test_postgres_uses_the_isolated_database_and_persists_users(): void
    {
        $identity = DB::selectOne('select current_database() as db, current_user as username');

        $this->assertSame('smartfit_test', $identity->db);
        $this->assertSame('smartfit_test', $identity->username);

        $user = User::factory()->create();

        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_filament_requires_authentication_and_accepts_active_staff(): void
    {
        $this->get('/admin')->assertRedirect(route('filament.admin.auth.login'));
        $this->get('/admin/login')->assertOk();

        $this->actingAs(User::factory()->create())
            ->get('/admin')
            ->assertForbidden();

        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin')
            ->assertOk();
    }
}
