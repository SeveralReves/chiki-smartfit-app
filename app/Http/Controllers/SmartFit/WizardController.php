<?php

namespace App\Http\Controllers\SmartFit;

use App\Enums\FitFlow;
use App\Models\City;
use Illuminate\View\View;

class WizardController
{
    public function __invoke(string $journey): View
    {
        $flow = match ($journey) {
            'primeros-lentes' => FitFlow::First,
            'renovacion' => FitFlow::Renewal,
        };

        $cities = City::query()->where('active', true)->orderBy('name')->get(['id', 'name']);

        return view('smartfit.wizard', compact('flow', 'cities'));
    }
}
