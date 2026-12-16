<?php

namespace App\Filament\Resources\FitCases\Pages;

use App\Actions\SmartFit\ReviewFitCase;
use App\Enums\CaseStatus;
use App\Filament\Resources\FitCases\FitCaseResource;
use App\Models\FitCase;
use Filament\Actions\Action;
use Filament\Facades\Filament;
use Filament\Resources\Pages\ViewRecord;
use Illuminate\Support\Facades\Gate;

class ViewFitCase extends ViewRecord
{
    protected static string $resource = FitCaseResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('startReview')
                ->label('Iniciar revisión')
                ->authorize(fn (FitCase $record) => Gate::forUser(Filament::auth()->user())->allows('review', $record))
                ->visible(fn (FitCase $record) => $record->status === CaseStatus::PendingReview)
                ->requiresConfirmation()
                ->action(function (FitCase $record, ReviewFitCase $review): void {
                    $review->start(Filament::auth()->user(), $record);
                    $record->refresh();
                }),
        ];
    }
}
