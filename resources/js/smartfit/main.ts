import { createApp } from 'vue';
import BootstrapStatus from './islands/BootstrapStatus.vue';

for (const island of document.querySelectorAll('[data-island="bootstrap-status"]')) {
    createApp(BootstrapStatus).mount(island);
}
