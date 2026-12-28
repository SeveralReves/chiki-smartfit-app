import { createHash, randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';

const assets = new URL('../public/smartfit/measurement/', import.meta.url);
const model = new URL('face-landmarker-float16-v1.task', assets);
const source = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const checksum = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff';
const wasm = new URL('tasks-vision-0.10.21/', assets);

const hash = (data) => createHash('sha256').update(data).digest('hex');

await mkdir(wasm, { recursive: true });
let installed;
try {
    installed = await readFile(model);
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}

if (!installed || hash(installed) !== checksum) {
    const response = await fetch(source, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`No se pudo descargar MediaPipe Face Landmarker: HTTP ${response.status}.`);

    const bytes = Buffer.from(await response.arrayBuffer());
    if (hash(bytes) !== checksum) throw new Error('La verificación SHA-256 del modelo de MediaPipe falló.');

    const temporary = new URL(`face-landmarker-${randomUUID()}.tmp`, assets);
    try {
        await writeFile(temporary, bytes);
        await rename(temporary, model);
    } finally {
        await rm(temporary, { force: true });
    }
}

for (const name of [
    'vision_wasm_internal.js',
    'vision_wasm_internal.wasm',
    'vision_wasm_nosimd_internal.js',
    'vision_wasm_nosimd_internal.wasm',
]) {
    const source = new URL(`../node_modules/@mediapipe/tasks-vision/wasm/${name}`, import.meta.url);
    await copyFile(source, new URL(name, wasm));
}

console.log('MediaPipe Tasks Vision 0.10.21 y modelo float16/1 preparados para servir desde SmartFit.');

await copyFile(
    new URL('../node_modules/@techstark/opencv-js/dist/opencv.js', import.meta.url),
    new URL('opencv-4.10.0.js', assets),
);
