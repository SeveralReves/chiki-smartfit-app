@extends('layouts.smartfit')

@section('title', $flow->getLabel().' · Chiki SmartFit')

@section('assets')
    @vite(['resources/scss/smartfit.scss', 'resources/js/smartfit/main.ts'])
@endsection

@section('content')
    <main id="contenido" class="smartfit__main fit-wizard" tabindex="-1">
        <div
            data-island="fit-wizard"
            data-flow="{{ $flow->value }}"
            data-cities="{{ $cities->toJson() }}"
            data-home-url="{{ route('home') }}"
            data-icon-url="{{ asset('smartfit/icons.svg') }}"
            data-preparation-photo="{{ asset('smartfit/media/captura.webp') }}"
            data-calibration-enabled="{{ config('smartfit.measurement_calibration_enabled') ? 'true' : 'false' }}"
        >
            <section class="fit-wizard__card">
                <h1>{{ $flow->getLabel() }}</h1>
                <p class="fit-wizard__loading" role="status">Abriendo el asistente… Si esta pantalla persiste, vuelve a cargar la página.</p>
                <noscript>
                    <p>Activa JavaScript para abrir el asistente.</p>
                </noscript>
                <a class="smartfit-button smartfit-button--secondary" href="{{ route('home') }}">Volver al inicio</a>
            </section>
        </div>
    </main>
@endsection
