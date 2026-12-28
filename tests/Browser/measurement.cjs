const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const url = process.env.SMARTFIT_APP_URL;

async function enterCapture(page, renewal = false) {
    await page.goto(`${url}/evaluacion/${renewal ? 'renovacion' : 'primeros-lentes'}`);
    await page.getByLabel('Alias', { exact: true }).fill('TEST caso técnico');
    await page.getByLabel('Ciudad').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Continuar' }).click();
    if (renewal) await page.getByRole('checkbox', { name: 'No puedo leer el calibre o el puente.' }).check();

    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await page.evaluate(() => window.cameraTest.calls), 0);
    await page.getByRole('checkbox', { name: /Soy el representante/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('heading', { name: 'Captura guiada' }).waitFor();
}

async function installSyntheticCamera(page) {
    await page.addInitScript(() => {
        window.cameraTest = { calls: 0, stops: 0, mode: 'ok', model: 'ok', closeCount: 0 };
        Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
            value: async (options) => {
                window.cameraTest.calls++;
                if (options.audio !== false) throw new Error('Se solicitó audio');

                if (window.cameraTest.mode === 'denied') throw new DOMException('', 'NotAllowedError');
                if (window.cameraTest.mode === 'missing') throw new DOMException('', 'NotFoundError');
                if (window.cameraTest.mode === 'late') await new Promise((resolve) => setTimeout(resolve, 800));

                const canvas = document.createElement('canvas');
                canvas.width = 1280;
                canvas.height = 720;
                const ctx = canvas.getContext('2d');
                const image = window.cameraTest.image ? new Image() : null;
                if (image) {
                    image.src = window.cameraTest.image;
                    await image.decode();
                }
                const paint = () => {
                    ctx.fillStyle = '#748292';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    if (image) {
                        const height = 700;
                        const width = height * image.width / image.height;
                        ctx.drawImage(image, (canvas.width - width) / 2, 10, width, height);
                    }
                };
                paint();
                const media = canvas.captureStream(15);
                const track = media.getVideoTracks()[0];
                const originalStop = track.stop.bind(track);
                const timer = setInterval(paint, 80);
                track.stop = () => {
                    clearInterval(timer);
                    window.cameraTest.stops++;
                    originalStop();
                };
                return media;
            },
        });
    });
}

async function capturePhoto(page, action = 'Activar cámara') {
    await page.getByRole('button', { name: action }).click();
    const guide = page.locator('.camera-capture__guide');
    await guide.waitFor();
    assert.equal(await guide.getAttribute('viewBox'), '0 0 1280 720');
    await page.getByRole('button', { name: 'Tomar foto' }).click();
    await page.getByRole('button', { name: 'Repetir foto' }).waitFor();
}

async function markPattern(page) {
    const stage = page.getByRole('group', { name: 'Foto congelada para marcar la tarjeta patrón' });
    const box = await stage.boundingBox();
    const ratio = Math.min(box.width / 1280, box.height / 720);
    const left = (box.width - 1280 * ratio) / 2;
    const top = (box.height - 720 * ratio) / 2;
    assert(top > 3);
    await page.mouse.click(box.x + box.width / 2, box.y + 2);
    await page.getByText('0 de 2 extremos marcados').waitFor();

    for (const x of [400, 600]) {
        await page.mouse.click(box.x + box.width - left - x * ratio, box.y + top + 600 * ratio);
    }

    await page.getByText('2 de 2 extremos marcados').waitFor();
    const marked = await stage.locator('line').evaluate((line) => {
        const position = (axis) => Number(line.getAttribute(axis));
        return Math.hypot(position('x1') - position('x2'), position('y1') - position('y2'));
    });
    assert(Math.abs(marked - 200) <= 5);
    return marked;
}

async function main() {
    const browser = await chromium.launch({
        executablePath: process.env.SMARTFIT_CHROMIUM_PATH,
        args: [`--unsafely-treat-insecure-origin-as-secure=${url}`, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
        await installSyntheticCamera(page);
        const writes = [];
        const remote = [];
        page.on('request', (request) => {
            if (new URL(request.url()).origin !== url) remote.push(request.url());
            if (request.method() !== 'GET') writes.push(request.method());
        });
        await page.route('**/build/assets/landmarker-*.js', (route) => route.fulfill({
            contentType: 'application/javascript',
            body: `
                export async function createFaceDetector() {
                    if (window.cameraTest.model === 'fail') throw Error('Modelo simulado no disponible');
                    return {
                        assess(photo, sample) {
                            if (photo.width !== 1280 || photo.height !== 720 || Math.abs(sample[0] - 116) > 5) throw Error('Frame inesperado');
                            if (window.cameraTest.model === 'framing') return { quality: 'invalid', reason: 'framing' };
                            if (window.cameraTest.model === 'multiple') return { quality: 'invalid', reason: 'multiple_faces' };
                            return { quality: 'valid', distances: { faceWidthPx: 300, irisDistancePx: 140 } };
                        },
                        close() { window.cameraTest.closeCount++; },
                    };
                }
            `,
        }));

        await enterCapture(page);
        await page.evaluate(() => { window.cameraTest.mode = 'denied'; });
        await page.getByRole('button', { name: 'Activar cámara' }).click();
        await page.getByText(/navegador no dio permiso/).waitFor();
        await page.evaluate(() => { window.cameraTest.mode = 'missing'; });
        await page.getByRole('button', { name: 'Activar cámara' }).click();
        await page.getByText(/No encontramos una cámara/).waitFor();

        await page.evaluate(() => { window.cameraTest.mode = 'ok'; });
        await capturePhoto(page);
        assert.equal(await page.evaluate(() => window.cameraTest.stops), 1);
        assert.equal(await page.evaluate(() => window.cameraTest.closeCount), 1);
        const confirmation = page.getByRole('checkbox', { name: /Confirmo que marqué/ });
        assert.equal(await confirmation.isEnabled(), false);
        assert.equal(await page.getByLabel(/Longitud conocida/).count(), 0);
        const markedLength = await markPattern(page);
        assert.equal(await page.getByText('Estimación orientativa').count(), 0);
        await confirmation.check();
        await page.getByText('Estimación orientativa').waitFor();
        assert.equal(await page.locator('dd').first().innerText(), `${Math.round(300 * 85.6 / markedLength)} mm`);
        assert.equal(await page.locator('dd').last().innerText(), `${Math.round(140 * 85.6 / markedLength)} mm`);
        await confirmation.uncheck();
        assert.equal(await page.getByText('Estimación orientativa').count(), 0);

        await page.getByRole('button', { name: 'Repetir foto' }).click();
        assert.equal(await page.getByText('Estimación orientativa').count(), 0);
        await page.evaluate(() => { window.cameraTest.model = 'framing'; });
        await page.getByRole('button', { name: 'Tomar foto' }).click();
        await page.getByText(/frente, el mentón o los lados quedan cerca del borde/).waitFor();
        assert.equal(await page.getByRole('group', { name: /Foto congelada para marcar/ }).count(), 0);

        await page.evaluate(() => { window.cameraTest.model = 'multiple'; });
        await capturePhoto(page, 'Repetir foto');
        await page.getByText(/más de un rostro/).waitFor();
        await page.getByText(/Primero necesitamos una foto apta de una sola persona/).waitFor();
        assert.equal(await page.getByRole('group', { name: /Foto congelada para marcar/ }).count(), 0);

        await page.evaluate(() => { window.cameraTest.model = 'fail'; });
        await page.getByRole('button', { name: 'Repetir foto' }).click();
        await page.getByRole('button', { name: 'Tomar foto' }).click();
        await page.getByText(/No pudimos analizar la foto/).waitFor();
        assert.equal(await page.evaluate(() => window.cameraTest.stops), 4);

        await page.evaluate(() => { window.cameraTest.mode = 'late'; });
        await page.getByRole('button', { name: 'Activar cámara' }).click();
        await page.getByRole('button', { name: 'Atrás' }).click();
        await page.waitForFunction(() => window.cameraTest.stops === 5);
        assert.equal(await page.locator('video, canvas').count(), 0);

        await enterCapture(page, true);
        await capturePhoto(page);
        await page.getByRole('checkbox', { name: /Confirmo que la montura/ }).check();
        await page.getByText(/Foto revisada en este dispositivo/).waitFor();
        assert.equal(await page.getByRole('group', { name: /Foto congelada para marcar/ }).count(), 0);
        assert.equal(await page.locator('dd').count(), 0);
        assert.deepEqual(writes, []);
        assert.deepEqual(remote, []);
        assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
        await page.close();
        console.log('PASS T03–T05, cámara y detector sintéticos: permisos, calidad, referencia, reintento, cancelación y renovación.');

        const real = await browser.newPage({ viewport: { width: 390, height: 844 } });
        await installSyntheticCamera(real);
        await real.route('**/evaluacion/**', async (route) => {
            const response = await route.fetch();
            const body = (await response.text()).replace('data-calibration-enabled="true"', 'data-calibration-enabled="false"');
            await route.fulfill({ response, body });
        });
        const assets = [];
        const failed = [];
        real.on('request', (request) => {
            if (new URL(request.url()).origin !== url || request.method() !== 'GET') failed.push(request.url());
        });
        real.on('response', (response) => {
            if (response.url().includes('/measurement/')) {
                const origin = new URL(response.url()).origin;
                if (origin !== url || !response.ok()) failed.push(response.url() + ' ' + response.status());
                assets.push(new URL(response.url()).pathname);
            }
        });
        await enterCapture(real);
        await real.getByRole('button', { name: 'Atrás' }).click();
        assert.equal(await real.getByText('Usa una tarjeta patrón').count(), 0);
        assert.equal(await real.locator('img[src*="captura.webp"]').count(), 0);
        await real.getByRole('button', { name: 'Continuar' }).click();
        assert.deepEqual(assets, []);
        await capturePhoto(real);
        await real.getByText(/No encontramos un rostro/).waitFor();
        await real.evaluate(() => { window.cameraTest.image = '/smartfit/media/captura.webp'; });
        await capturePhoto(real, 'Repetir foto');
        await real.getByText('Distancias en la imagen', { exact: true }).waitFor();
        assert.equal(await real.locator('dd').count(), 2);
        assert.match(await real.locator('dd').first().innerText(), /^\d+ px$/);
        assert.match(await real.locator('dd').last().innerText(), /^\d+ px$/);
        assert.equal(await real.getByLabel(/Longitud conocida/).count(), 0);
        assert.equal(await real.getByText('Estimación orientativa').count(), 0);
        assert(assets.some((entry) => entry.endsWith('.wasm')));
        assert(assets.some((entry) => entry.endsWith('face-landmarker-float16-v1.task')));
        assert.deepEqual(failed, []);
        assert.equal(await real.evaluate(() => window.cameraTest.stops), 2);
        await real.close();
        console.log('PASS MediaPipe real rechazó un fotograma sin rostro y mostró distancias en px con un retrato ficticio, sin tarjeta ni mm.');
    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
