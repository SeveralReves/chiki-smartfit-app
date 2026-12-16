import vue from '@vitejs/plugin-vue';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/js/smartfit/main.ts',
                'resources/js/smartfit/hero-motion.ts',
                'resources/scss/smartfit.scss',
            ],
            refresh: true,
        }),
        vue(),
    ],
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        hmr: {
            host: process.env.VITE_HOST || 'localhost',
            clientPort: Number(process.env.VITE_PORT || 5173),
        },
    },
    test: {
        environment: 'jsdom',
        include: ['resources/js/smartfit/**/*.test.ts'],
    },
});
