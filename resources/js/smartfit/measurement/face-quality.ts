import type { ProjectedDistances } from './calibration';
import { distance, normalizedToPixels, pointInImage, validSize, type Point, type Size } from './geometry';

// Indices from the MediaPipe topology used by the POC. Width is projected between face-oval points.
const indices = { forehead: 10, chin: 152, sideA: 234, sideB: 454, irisA: 468, irisB: 473 };
export type QualityReason = 'face_missing' | 'multiple_faces' | 'landmarks_insufficient'
    | 'framing' | 'face_too_small' | 'pose' | 'lighting';

export type FaceQuality = {
    quality: 'insufficient' | 'invalid';
    reason: QualityReason;
} | {
    quality: 'valid';
    distances: ProjectedDistances;
};

interface Detection {
    faceLandmarks: Point[][];
    facialTransformationMatrixes: { data: number[] }[];
}

function inside(point: Point | undefined, margin: number): point is Point {
    return point !== undefined && pointInImage(point, { width: 1, height: 1 })
        && point.x >= margin && point.x <= 1 - margin && point.y >= margin && point.y <= 1 - margin;
}

function finitePoint(point: Point | undefined): point is Point {
    return point !== undefined && Number.isFinite(point.x) && Number.isFinite(point.y);
}

export function assessFace(detection: Detection, image: Size): FaceQuality {
    const [points] = detection.faceLandmarks;

    if (!points) return { quality: 'insufficient', reason: 'face_missing' };
    if (detection.faceLandmarks.length !== 1) return { quality: 'invalid', reason: 'multiple_faces' };
    if (!validSize(image)) return { quality: 'insufficient', reason: 'landmarks_insufficient' };

    const top = points[indices.forehead];
    const bottom = points[indices.chin];
    const sideA = points[indices.sideA];
    const sideB = points[indices.sideB];
    if (!finitePoint(top) || !finitePoint(bottom) || !finitePoint(sideA) || !finitePoint(sideB)) {
        return { quality: 'insufficient', reason: 'landmarks_insufficient' };
    }

    if (![top, bottom, sideA, sideB].every((point) => inside(point, 0.035))) {
        return { quality: 'invalid', reason: 'framing' };
    }

    const a = normalizedToPixels(sideA, image);
    const b = normalizedToPixels(sideB, image);
    const faceWidthPx = distance(a, b);
    const centered = Math.abs((sideA.x + sideB.x) / 2 - 0.5) <= 0.16
        && Math.abs((top.y + bottom.y) / 2 - 0.5) <= 0.18;
    if (!centered) return { quality: 'invalid', reason: 'framing' };
    if (faceWidthPx < image.width * 0.18) return { quality: 'invalid', reason: 'face_too_small' };

    const matrix = detection.facialTransformationMatrixes[0]?.data;
    if (!matrix || matrix.length !== 16 || !matrix.every(Number.isFinite)
        || Math.hypot(matrix[8], matrix[9], matrix[10]) === 0) {
        return { quality: 'insufficient', reason: 'landmarks_insufficient' };
    }

    const irisA = points[indices.irisA];
    const irisB = points[indices.irisB];
    const eyes = inside(irisA, 0) && inside(irisB, 0)
        ? [normalizedToPixels(irisA, image), normalizedToPixels(irisB, image)] as const
        : null;
    const irisDistancePx = eyes ? distance(...eyes) || null : null;
    const [rollA, rollB] = irisDistancePx && eyes ? eyes : [a, b];
    const tilt = Math.atan2(Math.hypot(matrix[8], matrix[9]), Math.abs(matrix[10]));
    const roll = Math.atan2(Math.abs(rollA.y - rollB.y), Math.abs(rollA.x - rollB.x));
    if (tilt > 15 * Math.PI / 180 || roll > 10 * Math.PI / 180) {
        return { quality: 'invalid', reason: 'pose' };
    }

    return { quality: 'valid', distances: { faceWidthPx, irisDistancePx } };
}

export function hasUsableExposure(rgba: Uint8ClampedArray): boolean {
    let exposedPixels = 0;
    for (let i = 0; i < rgba.length; i += 4) {
        const luminance = (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
        if (luminance >= 24 && luminance <= 241) exposedPixels++;
    }

    return rgba.length > 0 && exposedPixels >= rgba.length / 8;
}
