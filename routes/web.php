<?php

use App\Http\Controllers\SmartFit\WizardController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'smartfit.home')->name('home');

Route::get('/evaluacion/{journey}', WizardController::class)
    ->whereIn('journey', ['primeros-lentes', 'renovacion'])
    ->name('smartfit.wizard');
