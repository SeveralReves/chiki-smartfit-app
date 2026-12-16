<?php

namespace App\Actions\SmartFit;

use App\Data\SmartFit\FitCaseSubmission;
use App\Enums\FitFlow;
use App\Enums\MeasurementSource;
use App\Models\FitCase;
use App\Models\FitMeasurement;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateFitCase
{
    public function __construct(private readonly CaseCodeGenerator $codes) {}

    public function handle(FitCaseSubmission $submission): FitCase
    {
        if (! $submission->representativeAccepted || blank($submission->consentVersion)) {
            throw ValidationException::withMessages(['consent' => 'Se requiere el consentimiento del representante.']);
        }

        if (blank($submission->submissionKey)) {
            throw ValidationException::withMessages(['submissionKey' => 'Se requiere una clave para la solicitud.']);
        }

        $measurement = $submission->measurement;
        if ($measurement && ($measurement->source === MeasurementSource::Photo) !== ($submission->flow === FitFlow::First)) {
            throw ValidationException::withMessages(['measurement' => 'La fuente de la medición no corresponde al recorrido.']);
        }

        $acceptedAt = now();

        for ($attempt = 1; ; $attempt++) {
            try {
                return DB::transaction(function () use ($submission, $measurement, $acceptedAt): FitCase {
                    $case = new FitCase;
                    $case->forceFill([
                        'case_code' => $this->codes->generate(),
                        'flow' => $submission->flow,
                        'city_id' => $submission->cityId,
                        'child_alias' => trim($submission->childAlias),
                        'age' => $submission->age,
                        'submission_version' => FitCaseSubmission::VERSION,
                        'submission_key_hash' => hash('sha256', $submission->submissionKey),
                        'consent_version' => $submission->consentVersion,
                        'consent_accepted_at' => $acceptedAt,
                    ])->save();

                    if ($measurement) {
                        $original = (new FitMeasurement)->forceFill($measurement->attributes());
                        $case->measurement()->save($original);
                    }

                    return $case;
                });
            } catch (UniqueConstraintViolationException $exception) {
                if ($attempt >= 5 || ! str_contains($exception->errorInfo[2] ?? '', '"fit_cases_code_unique"')) {
                    throw $exception;
                }
            }
        }
    }
}
