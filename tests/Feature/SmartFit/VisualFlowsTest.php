<?php

namespace Tests\Feature\SmartFit;

use App\Models\City;
use Tests\TestCase;

class VisualFlowsTest extends TestCase
{
    public function test_wizard_renders_both_flows_with_only_active_cities(): void
    {
        City::factory()->create(['name' => 'TEST ciudad activa']);
        City::factory()->create(['name' => 'TEST ciudad deshabilitada', 'active' => false]);

        foreach (['primeros-lentes' => 'first', 'renovacion' => 'renewal'] as $slug => $flow) {
            $this->withoutVite()
                ->get(route('smartfit.wizard', ['journey' => $slug]).'?muestra=resultado')
                ->assertOk()
                ->assertSee('data-island="fit-wizard"', false)
                ->assertSee('data-flow="'.$flow.'"', false)
                ->assertSee('TEST ciudad activa')
                ->assertDontSee('TEST ciudad deshabilitada')
                ->assertDontSee('Modo presentación')
                ->assertDontSee('Confirmar solicitud');
        }
    }

    public function test_visual_flows_have_no_submission_or_confirmation_endpoint(): void
    {
        $this->get('/evaluacion/desconocido')->assertNotFound();
        $this->post('/smartfit/cases')->assertNotFound();
        $this->get('/confirmacion/TEST')->assertNotFound();
    }

    public function test_calibration_controls_can_be_enabled_for_a_review_environment(): void
    {
        $this->withoutVite();
        config(['smartfit.measurement_calibration_enabled' => false]);
        $this->get('/evaluacion/primeros-lentes')->assertSee('data-calibration-enabled="false"', false);

        config(['smartfit.measurement_calibration_enabled' => true]);
        $this->get('/evaluacion/primeros-lentes')->assertSee('data-calibration-enabled="true"', false);
    }
}
