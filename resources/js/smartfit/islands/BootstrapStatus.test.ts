import { expect, test } from 'vitest';
import { nextTick } from 'vue';

test('monta la isla únicamente en el nodo marcado', async () => {
    document.body.innerHTML = '<main><h1>Chiki SmartFit</h1><p data-island="bootstrap-status"></p></main>';

    await import('../main');
    await nextTick();

    expect(document.querySelector('h1')?.textContent).toBe('Chiki SmartFit');
    expect(document.querySelector('[data-island] [role="status"]')?.textContent).toBe('Entorno local disponible');
});
