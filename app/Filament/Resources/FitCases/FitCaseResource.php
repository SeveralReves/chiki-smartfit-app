<?php

namespace App\Filament\Resources\FitCases;

use App\Filament\Resources\FitCases\Pages\ListFitCases;
use App\Filament\Resources\FitCases\Pages\ViewFitCase;
use App\Models\FitCase;
use Closure;
use Filament\Actions\ViewAction;
use Filament\Facades\Filament;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class FitCaseResource extends Resource
{
    protected static ?string $model = FitCase::class;

    protected static ?string $modelLabel = 'caso';

    protected static ?string $pluralModelLabel = 'casos';

    protected static ?string $recordTitleAttribute = 'case_code';

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->visibleTo(Filament::auth()->user());
    }

    public static function resolveRecordRouteBinding(int|string $key, ?Closure $modifyQuery = null): ?Model
    {
        $id = filter_var($key, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

        return $id === false ? null : parent::resolveRecordRouteBinding($id, $modifyQuery);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('id', 'desc')
            ->columns([
                TextColumn::make('case_code')->label('Código')->searchable(),
                TextColumn::make('branch.name')->label('Sede')->placeholder('Sin sede'),
                TextColumn::make('status')->label('Estado'),
            ])
            ->recordActions([
                ViewAction::make()->label('Ver caso'),
            ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('case_code')->label('Código'),
            TextEntry::make('flow')->label('Recorrido'),
            TextEntry::make('city.name')->label('Ciudad'),
            TextEntry::make('branch.name')->label('Sede')->placeholder('Sin sede'),
            TextEntry::make('status')->label('Estado'),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListFitCases::route('/'),
            'view' => ViewFitCase::route('/{record}'),
        ];
    }
}
