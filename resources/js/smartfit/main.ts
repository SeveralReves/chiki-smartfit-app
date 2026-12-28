import { createApp } from 'vue';
import FitWizard from './islands/FitWizard.vue';
import type { CityOption } from './islands/fit-wizard';

for (const island of document.querySelectorAll<HTMLElement>('[data-island="fit-wizard"]')) {
    const { flow, cities, homeUrl, iconUrl, preparationPhoto, calibrationEnabled } = island.dataset;

    if ((flow === 'first' || flow === 'renewal') && cities && homeUrl && iconUrl && preparationPhoto) {
        createApp(FitWizard, {
            flow,
            cities: JSON.parse(cities) as CityOption[],
            homeUrl,
            iconUrl,
            preparationPhoto,
            calibrationEnabled: calibrationEnabled === 'true',
        }).mount(island);
    }
}
