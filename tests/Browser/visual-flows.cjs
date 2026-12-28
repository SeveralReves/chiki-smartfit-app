const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const appUrl = process.env.SMARTFIT_APP_URL;
const demoRoot = path.resolve(process.env.SMARTFIT_DEMO_DIST);
const output = path.resolve(process.env.SMARTFIT_SCREENSHOTS);
const types = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
};
const journeys = [
    { slug: 'primeros-lentes', link: 'Son sus primeros lentes', title: 'Prepara la captura' },
    { slug: 'renovacion', link: 'Mi pequeño ya utiliza lentes', title: 'Los números de su montura' },
];

function serveDemo() {
    return http.createServer((request, response) => {
        const pathname = new URL(request.url, 'http://localhost').pathname;
        const file = path.resolve(demoRoot, '.' + pathname);
        if (file !== demoRoot && !file.startsWith(demoRoot + path.sep)) {
            response.writeHead(404).end();
            return;
        }

        const target = path.extname(file) ? file : path.join(demoRoot, 'index.html');
        if (!fs.existsSync(target)) {
            response.writeHead(404).end();
            return;
        }

        response.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' });
        fs.createReadStream(target).pipe(response);
    }).listen(0, '127.0.0.1');
}

async function screenshot(page, name, size) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(output, `${name}-${size}.png`), animations: 'disabled' });
}

async function checkLayout(page) {
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    assert.equal(await page.evaluate(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0)), true);
}

async function checkHover(browser, url, selectors) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    await page.goto(url);
    const cta = page.locator(selectors.cta);
    const tile = page.locator(selectors.tile);

    async function waitForHover(selector, offset) {
        await page.waitForFunction(({ selector, offset }) => {
            const element = document.querySelector(selector);
            const movement = new DOMMatrix(getComputedStyle(element).transform);
            const gloss = new DOMMatrix(getComputedStyle(element, '::before').transform);
            return Math.abs(movement.m42 - offset) < 0.05 && gloss.m41 > 0;
        }, { selector, offset });
    }

    await cta.hover();
    await waitForHover(selectors.cta, -2);
    await tile.hover();
    await waitForHover(selectors.tile, -4);
    await page.waitForFunction(({ tile, portrait, arrow }) => {
        const card = document.querySelector(tile);
        return getComputedStyle(card).boxShadow !== 'none'
            && new DOMMatrix(getComputedStyle(card.querySelector(portrait)).transform).b > 0.08
            && new DOMMatrix(getComputedStyle(card.querySelector(arrow)).transform).m41 > 4;
    }, selectors);

    const artwork = page.locator(selectors.artwork);
    await artwork.scrollIntoViewIfNeeded();
    const frame = await artwork.boundingBox();
    const photo = artwork.locator(selectors.photo);
    const before = await photo.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m41);
    await page.mouse.move(frame.x + frame.width * 0.76, frame.y + frame.height * 0.48);
    await page.waitForFunction(({ artwork, photo, before }) => {
        const image = document.querySelector(artwork).querySelector(photo);
        return new DOMMatrix(getComputedStyle(image).transform).m41 - before > 2;
    }, { ...selectors, before });
    await page.close();
}

async function enterProfile(page) {
    await page.getByLabel('Alias', { exact: true }).fill('TEST alias sintético');
    const city = page.getByLabel('Ciudad');
    await city.selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Continuar' }).press('Enter');
}

async function checkJourney(page, journey, width) {
    await page.getByRole('link', { name: new RegExp(journey.link) }).click();
    await page.getByRole('heading', { name: 'Conozcamos a tu chiki' }).waitFor();
    assert.equal(await page.getByRole('checkbox').count(), 0);
    assert.match(await page.getByLabel('Ciudad').locator('option').nth(1).textContent(), /nombre deliberadamente largo/);
    assert.equal(await page.getByLabel('Ciudad').locator('option').count(), 2);
    await checkLayout(page);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await page.getByLabel('Alias', { exact: true }).evaluate((field) => field === document.activeElement), true);
    assert.equal(await page.getByLabel('Alias', { exact: true }).getAttribute('aria-invalid'), 'true');

    for (const field of [page.getByLabel(/Edad/), page.getByLabel('Ciudad')]) {
        await page.keyboard.press('Tab');
        const focus = await field.evaluate((element) => {
            const style = getComputedStyle(element);
            return [document.activeElement === element, style.outlineStyle, style.outlineWidth, style.outlineOffset];
        });
        assert.deepEqual(focus, [true, 'solid', '2px', '-2px']);
    }

    await enterProfile(page);
    const title = page.getByRole('heading', { name: journey.title });
    await title.waitFor();
    assert.equal(await title.evaluate((heading) => heading === document.activeElement), true);
    assert.match(await page.locator('[aria-current="step"]').innerText(), /Preparación|Montura actual/);
    await page.getByRole('button', { name: 'Atrás' }).click();
    assert.equal(await page.getByLabel('Alias', { exact: true }).inputValue(), 'TEST alias sintético');
    assert.notEqual(await page.getByLabel('Ciudad').inputValue(), '');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await title.waitFor();
    await checkLayout(page);

    if (width > 320) {
        await screenshot(page, `app-${journey.slug}`, `${width}x${page.viewportSize().height}`);
    }

    if (journey.slug === 'renovacion') {
        await page.getByLabel('Calibre (mm)').fill('0');
        await page.getByRole('button', { name: 'Continuar' }).click();
        await page.getByText('Escribe un número positivo con hasta dos decimales.').waitFor();
        await page.getByLabel('Calibre (mm)').fill('52');
        await page.getByRole('checkbox', { name: 'No puedo leer el calibre o el puente.' }).check();
    }

    const consent = page.getByRole('checkbox', { name: /Soy el representante/ });
    assert.equal(await consent.isChecked(), false);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await consent.getAttribute('aria-invalid'), 'true');
    assert.equal(await page.getByRole('heading', { name: 'Captura guiada' }).count(), 0);

    await consent.check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('heading', { name: 'Captura guiada' }).waitFor();
    assert.match(await page.getByRole('status').innerText(), /Activar cámara/);
    assert.equal(await page.locator('input[type="file"], video:visible, canvas:visible').count(), 0);
    await checkLayout(page);

    if (width === 390 && journey.slug === 'primeros-lentes') {
        await screenshot(page, 'app-captura-pendiente', '390x844');
    }

    await page.getByRole('button', { name: 'Atrás' }).click();
    await consent.uncheck();
    await page.getByRole('button', { name: 'Continuar' }).click();
    assert.equal(await page.getByRole('heading', { name: 'Captura guiada' }).count(), 0);
    assert.deepEqual(await page.evaluate(() => [window.smartfitCameraCalls, localStorage.length, sessionStorage.length]), [0, 0, 0]);
}

async function main() {
    const server = serveDemo();
    await new Promise((resolve) => server.once('listening', resolve));
    const demoUrl = `http://127.0.0.1:${server.address().port}`;
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.SMARTFIT_CHROMIUM_PATH });
        await checkHover(browser, demoUrl, {
            cta: '.hero-action', tile: '.journey.first', portrait: '.journey-portrait',
            arrow: '.journey-arrow', artwork: '.hero-art', photo: '.portrait-window img',
        });
        await checkHover(browser, appUrl, {
            cta: '.smartfit-hero__action', tile: '.fit-choice--first', portrait: '.fit-choice__portrait',
            arrow: '.fit-choice__arrow', artwork: '.smartfit-hero__art', photo: '.smartfit-hero__portrait img',
        });
        const blockedModule = await browser.newPage();
        await blockedModule.route(/\/build\/assets\/main-[^/]+\.js$/, (route) => route.abort());
        await blockedModule.goto(`${appUrl}/evaluacion/primeros-lentes`);
        assert.match(await blockedModule.getByRole('status').innerText(), /Abriendo el asistente/);
        assert.match(await blockedModule.locator('noscript').textContent(), /Activa JavaScript/);
        assert.equal(await blockedModule.getByText('Activa JavaScript para abrir el asistente.', { exact: true }).isVisible(), false);
        await blockedModule.close();
        console.log('PASS hover de botón y tarjeta, reflejo, paralaje y aviso de carga cuando se bloquea el módulo.');

        for (const [width, height] of [[1440, 900], [390, 844], [320, 844]]) {
            const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
            const pageErrors = [];
            const writes = [];
            page.on('pageerror', (error) => pageErrors.push(error.message));
            page.on('request', (request) => {
                if (!['GET', 'HEAD'].includes(request.method()) && request.url().startsWith(appUrl)) {
                    writes.push(request.method());
                }
            });
            await page.addInitScript(() => {
                window.smartfitCameraCalls = 0;
                Object.defineProperty(navigator, 'mediaDevices', {
                    value: { getUserMedia() { window.smartfitCameraCalls++; return Promise.reject(new Error('Prueba de cámara')); } },
                });
            });

            await page.goto(appUrl);
            await page.getByRole('heading', { name: /Pequeños lentes/ }).waitFor();
            assert.equal(await page.locator('[data-island]').count(), 0);
            assert.equal(await page.locator('.smartfit-hero__copy').evaluate((element) => getComputedStyle(element).animationName), 'none');
            await checkLayout(page);
            await page.keyboard.press('Tab');
            const skip = page.getByRole('link', { name: 'Ir al contenido' });
            assert.equal(await skip.evaluate((element) => document.activeElement === element), true);
            await page.keyboard.press('Enter');
            assert.equal(await page.locator('#contenido').evaluate((element) => document.activeElement === element), true);

            const size = `${width}x${height}`;
            if (width > 320) {
                await page.goto(appUrl);
                await screenshot(page, 'app-inicio', size);
                await page.goto(demoUrl);
                await page.getByRole('heading', { name: /Pequeños lentes/ }).waitFor();
                await screenshot(page, 'demo-inicio', size);
            }

            for (const journey of journeys) {
                await page.goto(appUrl);
                await checkJourney(page, journey, width);

                if (width > 320) {
                    await page.goto(`${demoUrl}/evaluacion/${journey.slug}`);
                    await page.getByRole('button', { name: 'Usar perfil de ejemplo' }).click();
                    await page.getByRole('button', { name: 'Continuar' }).click();
                    await page.getByRole('heading', { name: journey.title }).waitFor();
                    await screenshot(page, `demo-${journey.slug}`, size);
                }
            }

            assert.deepEqual(writes, []);
            assert.deepEqual(pageErrors, []);
            await page.close();
            console.log(`PASS T01/T02/T15 en ${size}`);
        }
    } finally {
        server.close();
        await browser?.close();
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
