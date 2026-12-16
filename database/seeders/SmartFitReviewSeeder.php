<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\City;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use App\Models\FrameReference;
use App\Models\RoutingRule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class SmartFitReviewSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Las cuentas sintéticas requieren un entorno local o de pruebas.');
        }

        $credentials = DB::transaction(function (): array {
            $batch = strtolower((string) Str::ulid());
            $city = City::factory()->create(['name' => 'TEST ciudad '.$batch]);
            $branchA = Branch::factory()->for($city)->create(['name' => 'TEST sede A']);
            $branchB = Branch::factory()->for($city)->create(['name' => 'TEST sede B']);

            $credentials = [];
            foreach (['admin' => null, 'asesor-a' => $branchA, 'asesor-b' => $branchB] as $label => $branch) {
                $email = $label.'-'.$batch.'@smartfit.test';
                $password = Str::random(32);
                $factory = $branch ? User::factory()->adviser()->hasAttached($branch) : User::factory()->admin();
                $factory->reviewer()->create(['email' => $email, 'password' => $password, 'name' => 'TEST '.$label]);
                $credentials[] = ['correo' => $email, 'contraseña' => $password];
            }

            foreach ([$branchA, $branchB] as $branch) {
                FitCase::factory()->atBranch($branch)->has(FitMeasurement::factory(), 'measurement')->create();
                RoutingRule::factory()->create(['branch_id' => $branch->id]);
            }

            FitCase::factory()->for($city)->create();
            FrameReference::factory()->create();

            return $credentials;
        });

        $this->command?->table(['Correo', 'Contraseña'], $credentials);
    }
}
