import { expect, test } from 'vitest';
import { assessFace, hasUsableExposure } from './face-quality';

const image = { width: 1000, height: 500 };
const matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const points = () => {
    const landmarks = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    landmarks[10] = { x: 0.5, y: 0.2 };
    landmarks[152] = { x: 0.5, y: 0.8 };
    landmarks[234] = { x: 0.35, y: 0.5 };
    landmarks[454] = { x: 0.65, y: 0.5 };
    landmarks[468] = { x: 0.43, y: 0.4 };
    landmarks[473] = { x: 0.57, y: 0.4 };
    return landmarks;
};

test('T05: revisa la calidad del frame y conserva ancho aun sin puntos de iris', () => {
    const face = points();
    const data = { faceLandmarks: [face], facialTransformationMatrixes: [{ data: matrix }] };

    expect(assessFace(data, image)).toMatchObject({ quality: 'valid', distances: { faceWidthPx: 300 } });
    const shortFace = face.slice(0, 468);
    expect(assessFace({ ...data, faceLandmarks: [shortFace] }, image)).toMatchObject({
        quality: 'valid', distances: { faceWidthPx: 300, irisDistancePx: null },
    });
    expect(assessFace({ ...data, faceLandmarks: [] }, image)).toMatchObject({ reason: 'face_missing' });
    expect(assessFace({ ...data, faceLandmarks: [face, face] }, image)).toMatchObject({ reason: 'multiple_faces' });
    expect(assessFace({ ...data, facialTransformationMatrixes: [] }, image)).toMatchObject({ reason: 'landmarks_insufficient' });

    face[473].y = 0.65;
    expect(assessFace(data, image)).toMatchObject({ reason: 'pose' });
    face[234].x = -0.3;
    expect(assessFace(data, image)).toMatchObject({ reason: 'framing' });
    face[234].x = NaN;
    expect(assessFace(data, image)).toMatchObject({ reason: 'landmarks_insufficient' });
});

test('T05: distingue un mentón al borde de un rostro demasiado pequeño', () => {
    const face = points();
    const data = { faceLandmarks: [face], facialTransformationMatrixes: [{ data: matrix }] };

    face[152].y = 0.98;
    expect(assessFace(data, image)).toEqual({ quality: 'invalid', reason: 'framing' });

    face[152].y = 0.8;
    face[234].x = 0.44;
    face[454].x = 0.56;
    expect(assessFace(data, image)).toEqual({ quality: 'invalid', reason: 'face_too_small' });
});

test('T05: rechaza zonas centrales sin exposición suficiente', () => {
    expect(hasUsableExposure(new Uint8ClampedArray([0, 0, 0, 255]))).toBe(false);
    expect(hasUsableExposure(new Uint8ClampedArray([255, 255, 255, 255]))).toBe(false);
    expect(hasUsableExposure(new Uint8ClampedArray([110, 120, 130, 255]))).toBe(true);
});
