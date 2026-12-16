@props(['name', 'size' => 24])

<svg {{ $attributes }} width="{{ $size }}" height="{{ $size }}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <use href="{{ asset('smartfit/icons.svg') }}#{{ $name }}"></use>
</svg>
