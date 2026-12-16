@extends('layouts.smartfit')

@section('assets')
    @vite(['resources/scss/smartfit.scss', 'resources/js/smartfit/hero-motion.ts'])
@endsection

@section('content')
    <main id="contenido" class="smartfit__main smartfit-home" tabindex="-1">
        <section class="smartfit-hero" aria-labelledby="hero-title">
            <div class="smartfit__width smartfit-hero__inner">
                <div class="smartfit-hero__copy">
                    <p class="smartfit-eyebrow smartfit-hero__label">
                        <x-smartfit.icon name="sparkles" size="17" />
                        Asistente de monturas infantiles
                    </p>
                    <h1 class="smartfit-hero__title" id="hero-title">
                        Pequeños lentes.<br><em class="smartfit-hero__accent">Grandes aventuras.</em>
                    </h1>
                    <p class="smartfit-hero__intro">
                        Explora qué talla de montura podría quedarle a tu chiki. Una especialista de Chiki Lentes podrá orientarte desde cualquier lugar de Venezuela.
                    </p>
                    <div class="smartfit-hero__actions">
                        <a class="smartfit-button smartfit-button--yellow smartfit-hero__action" href="#recorridos">
                            Encuentra su talla <x-smartfit.icon name="arrow-right" size="20" />
                        </a>
                        <p class="smartfit-hero__note">Orientación de talla · Revisión por una especialista</p>
                    </div>
                </div>

                <figure class="smartfit-hero__art" data-hero-art>
                    <span class="smartfit-hero__halo" aria-hidden="true"></span>
                    <span class="smartfit-hero__lens smartfit-hero__lens--left" aria-hidden="true"></span>
                    <span class="smartfit-hero__bridge" aria-hidden="true"></span>
                    <span class="smartfit-hero__lens smartfit-hero__lens--right" aria-hidden="true"></span>
                    <div class="smartfit-hero__portrait">
                        <img src="{{ asset('smartfit/media/chiki-hero.webp') }}" alt="Retrato ilustrativo de una niña con montura lila" width="960" height="1200" fetchpriority="high">
                        <span class="smartfit-hero__glint" aria-hidden="true"></span>
                    </div>
                    <x-smartfit.icon class="smartfit-hero__star smartfit-hero__star--top" name="sparkles" size="65" />
                    <x-smartfit.icon class="smartfit-hero__star smartfit-hero__star--bottom" name="sparkles" size="40" />
                    <span class="smartfit-hero__dots" aria-hidden="true"><i></i><i></i><i></i></span>
                    <figcaption class="smartfit-hero__sticker">
                        <x-smartfit.icon name="glasses" size="29" />
                        <span>Asesoría en línea<br><strong>con Chiki Lentes</strong></span>
                    </figcaption>
                </figure>
            </div>
        </section>

        <section id="recorridos" class="fit-choices smartfit__width" aria-labelledby="choices-title" tabindex="-1">
            <div class="fit-choices__heading">
                <p class="smartfit-eyebrow">Elige un recorrido</p>
                <h2 id="choices-title">¿Por dónde empezamos?</h2>
            </div>
            <div class="fit-choices__grid">
                <a class="fit-choice fit-choice--renewal" href="{{ route('smartfit.wizard', ['journey' => 'renovacion']) }}">
                    <img class="fit-choice__portrait" src="{{ asset('smartfit/media/recorrido-renovacion.webp') }}" alt="" width="192" height="192">
                    <span>
                        <strong class="fit-choice__title">Mi pequeño ya utiliza lentes</strong>
                        <small class="fit-choice__description">Usa los números de su montura actual como punto de partida.</small>
                    </span>
                    <x-smartfit.icon class="fit-choice__arrow" name="arrow-right" size="23" />
                </a>
                <a class="fit-choice fit-choice--first" href="{{ route('smartfit.wizard', ['journey' => 'primeros-lentes']) }}">
                    <img class="fit-choice__portrait" src="{{ asset('smartfit/media/recorrido-primeros-lentes.webp') }}" alt="" width="192" height="192">
                    <span>
                        <strong class="fit-choice__title">Son sus primeros lentes</strong>
                        <small class="fit-choice__description">Prepárate para una captura guiada que ayude a orientar la talla.</small>
                    </span>
                    <x-smartfit.icon class="fit-choice__arrow" name="arrow-right" size="23" />
                </a>
            </div>
            <p class="fit-choices__assurance">
                <x-smartfit.icon name="shield-check" size="17" />
                Una especialista revisa la talla y el ajuste antes de recomendar una montura.
            </p>
        </section>
    </main>
@endsection
