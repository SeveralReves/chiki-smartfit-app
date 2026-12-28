const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function main() {
    const browser = await chromium.launch({ executablePath: process.env.SMARTFIT_CHROMIUM_PATH });
    try {
        const page = await browser.newPage();
        await page.goto(process.env.SMARTFIT_APP_URL || 'http://app-test:8000/');
        const outcome = await page.evaluate(async () => {
            const manifest = await fetch('/build/manifest.json').then((response) => response.json());
            const { detectCard } = await import('/build/' + manifest['resources/js/smartfit/measurement/card-detection.ts'].file);
            const canvas = document.createElement('canvas');
            canvas.width = 1280;
            canvas.height = 720;
            const context = canvas.getContext('2d');
            context.fillStyle = '#334455';
            context.fillRect(0, 0, 1280, 720);
            const blank = await detectCard(canvas);

            context.fillStyle = 'white';
            context.fillRect(200, 250, 342, 216);
            const one = await detectCard(canvas);
            context.fillRect(750, 250, 342, 216);
            const multiple = await detectCard(canvas);

            context.fillStyle = '#858585';
            context.fillRect(0, 0, 1280, 720);
            context.fillStyle = '#ababab';
            context.beginPath();
            context.roundRect(900, 190, 108, 172, 7);
            context.fill();
            context.fillStyle = '#555';
            context.fillRect(982, 204, 9, 145);
            context.fillStyle = '#999';
            for (let y = 220; y < 330; y += 8) context.fillRect(920, y, 32, 2);
            const textured = await detectCard(canvas);
            return { blank, one, multiple, textured };
        });
        assert.equal(outcome.blank, null);
        assert.equal(outcome.multiple, null);
        assert.equal(outcome.one?.length, 2);
        const [a, b] = outcome.one;
        assert(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 342) < 6);
        assert.equal(outcome.textured?.length, 2);
        const [c, d] = outcome.textured;
        assert(Math.abs(Math.hypot(c.x - d.x, c.y - d.y) - 172) < 12);
        console.log('PASS OpenCV real: tarjetas horizontal y vertical con textura, bordes redondeados y bajo contraste; fondo vacío y varios candidatos requieren marcas manuales.');
    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
