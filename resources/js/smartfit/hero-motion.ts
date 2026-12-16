const artwork = document.querySelector<HTMLElement>('[data-hero-art]');

if (artwork) {
    const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const offsets = ['--portrait-x', '--portrait-y', '--halo-x', '--halo-y'];

    const resetArtwork = () => {
        for (const property of offsets) {
            artwork.style.removeProperty(property);
        }
    };

    artwork.addEventListener('pointermove', (event) => {
        if (!pointerMotion.matches || event.pointerType !== 'mouse') return;

        const bounds = artwork.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        artwork.style.setProperty('--portrait-x', `${x * 16}px`);
        artwork.style.setProperty('--portrait-y', `${y * 16}px`);
        artwork.style.setProperty('--halo-x', `${x * -28}px`);
        artwork.style.setProperty('--halo-y', `${y * -28}px`);
    });

    artwork.addEventListener('pointerleave', resetArtwork);
    pointerMotion.addEventListener('change', resetArtwork);
}
