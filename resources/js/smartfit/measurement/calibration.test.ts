import { expect, test } from 'vitest';
import { calibrate, cardReferenceLengthMm } from './calibration';
import { distance, mapDisplayPoint, normalizedToPixels } from './geometry';

const size = { width: 1280, height: 720 };
const distances = { faceWidthPx: 300, irisDistancePx: 140 };
const edge = [{ x: 400, y: 600 }, { x: 600, y: 600 }];

test('T03: calibra ancho e iris del ejemplo únicamente con la referencia confirmada', () => {
    const result = calibrate(size, distances, edge, cardReferenceLengthMm, true);

    expect(result?.referenceLengthPx).toBe(200);
    expect(result?.referenceLengthMm).toBe(85.6);
    expect(result?.estimatedWidthMm).toBeCloseTo(128.4);
    expect(result?.estimatedIrisMm).toBeCloseTo(59.92);
    expect(calibrate(size, { ...distances, irisDistancePx: null }, edge, 85.6, true)?.estimatedIrisMm).toBeNull();
});

test('T03: rechaza referencias ausentes, fuera de imagen, demasiado pequeñas o sin confirmación', () => {
    for (const reference of [null, 0, -1, NaN, Infinity]) {
        expect(calibrate(size, distances, edge, reference, true)).toBeNull();
    }
    expect(calibrate(size, distances, edge, 85.6, false)).toBeNull();
    expect(calibrate(size, distances, edge.slice(0, 1), 85.6, true)).toBeNull();
    expect(calibrate(size, distances, [edge[0], edge[0]], 85.6, true)).toBeNull();
    expect(calibrate(size, distances, [edge[0], { x: -1, y: 600 }], 85.6, true)).toBeNull();
    expect(calibrate(size, distances, [edge[0], { x: 402, y: 600 }], 85.6, true)).toBeNull();
    expect(calibrate(size, { ...distances, faceWidthPx: Infinity }, edge, 85.6, true)).toBeNull();
});

test('T04: usa las dimensiones intrínsecas para las distancias y corrige contain, cover y espejo', () => {
    const image = { width: 1000, height: 500 };
    const a = normalizedToPixels({ x: 0.1, y: 0.2 }, image);
    const b = normalizedToPixels({ x: 0.4, y: 0.6 }, image);
    expect(distance(a, b)).toBeCloseTo(360.555);

    const viewport = { width: 400, height: 400 };
    expect(mapDisplayPoint({ x: 40, y: 140 }, viewport, image, false)).toEqual(a);
    expect(mapDisplayPoint({ x: 360, y: 140 }, viewport, image, true)).toEqual(a);
    expect(mapDisplayPoint({ x: 120, y: 80 }, viewport, image, false, 'cover')).toEqual({ x: 400, y: 100 });
    expect(mapDisplayPoint({ x: 40, y: 30 }, viewport, image, false)).toBeNull();
    expect(mapDisplayPoint({ x: 401, y: 100 }, viewport, image, true, 'cover')).toBeNull();
    expect(mapDisplayPoint({ x: 40, y: 120 }, viewport, { width: 0, height: 0 }, false)).toBeNull();
});
