import { expect, test, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import FitWizard from './FitWizard.vue';

test('monta el asistente en la isla Blade y conserva el contenido exterior', async () => {
    document.body.innerHTML = `
        <header>Chiki SmartFit</header>
        <div data-island="fit-wizard" data-flow="first" data-cities="[]"
            data-home-url="/" data-icon-url="/smartfit/icons.svg"
            data-preparation-photo="/smartfit/media/captura.webp"></div>`;

    await import('../main');
    await nextTick();

    expect(document.querySelector('header')?.textContent).toBe('Chiki SmartFit');
    expect(document.querySelector('[data-island] h1')?.textContent).toBe('Conozcamos a tu chiki');
    expect(document.querySelector<HTMLSelectElement>('#fit-city')?.disabled).toBe(true);
    expect(document.querySelector('input[type="checkbox"]')).toBeNull();
});

test('avanza con datos válidos, bloquea captura sin consentimiento y conserva el perfil al retroceder', async () => {
    document.body.innerHTML = '<div id="wizard-test"></div>';
    HTMLElement.prototype.scrollIntoView = vi.fn();
    const wizard = document.querySelector<HTMLElement>('#wizard-test')!;
    const app = createApp(FitWizard, {
        flow: 'first',
        cities: [{ id: 12, name: 'TEST Ciudad' }],
        homeUrl: '/',
        iconUrl: '/smartfit/icons.svg',
        preparationPhoto: '/smartfit/media/captura.webp',
    });
    app.mount(wizard);

    const submit = async () => {
        wizard.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
        await nextTick();
    };

    const alias = wizard.querySelector<HTMLInputElement>('#fit-alias')!;
    alias.value = 'TEST';
    alias.dispatchEvent(new Event('input'));
    const city = wizard.querySelector<HTMLSelectElement>('#fit-city')!;
    city.value = '12';
    city.dispatchEvent(new Event('change'));

    await submit();
    expect(wizard.querySelector('h1')?.textContent).toBe('Prepara la captura');
    await submit();
    expect(wizard.querySelector('#fit-consent')?.getAttribute('aria-invalid')).toBe('true');

    wizard.querySelector<HTMLInputElement>('#fit-consent')!.click();
    await submit();
    expect(wizard.querySelector('h1')?.textContent).toBe('Captura guiada');
    expect(wizard.querySelector('[role="status"]')?.textContent).toContain('Activar cámara');

    wizard.querySelector<HTMLButtonElement>('.fit-wizard__actions button')!.click();
    await nextTick();
    wizard.querySelector<HTMLButtonElement>('.fit-wizard__actions button')!.click();
    await nextTick();
    expect(wizard.querySelector<HTMLInputElement>('#fit-alias')?.value).toBe('TEST');
    expect(wizard.querySelector<HTMLSelectElement>('#fit-city')?.value).toBe('12');
    app.unmount();
});
