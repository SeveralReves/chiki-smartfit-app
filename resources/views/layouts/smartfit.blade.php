<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'Chiki SmartFit')</title>
    <link rel="icon" type="image/png" href="{{ asset('smartfit/favicon.png') }}">
    @yield('assets')
</head>
<body class="smartfit">
    <a class="smartfit__skip" href="#contenido">Ir al contenido</a>
    <header class="smartfit__header">
        <div class="smartfit__width smartfit__header-content">
            <a class="brand" href="{{ route('home') }}" aria-label="Chiki SmartFit, inicio">
                <img class="brand__logo" src="{{ asset('smartfit/media/chiki-lentes-logo.png') }}" alt="" width="400" height="227">
                <strong class="brand__name">SmartFit</strong>
            </a>
        </div>
    </header>

    @yield('content')

    <footer class="smartfit__footer">
        <div class="smartfit__width smartfit__footer-content">
            <span><strong>Chiki SmartFit</strong> · Chiki Lentes</span>
        </div>
    </footer>
</body>
</html>
