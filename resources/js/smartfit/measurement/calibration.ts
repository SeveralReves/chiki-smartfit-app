import { distance, pointInImage, validSize, type Point, type Size } from './geometry';

export const algorithmVersion = 'poc-port-v1';
export const cardReferenceLengthMm = 85.6;

export interface ProjectedDistances {
    faceWidthPx: number;
    irisDistancePx: number | null;
}

export function calibrate(
    image: Size,
    distances: ProjectedDistances,
    marks: Point[],
    referenceMm: number | null,
    referenceConfirmed: boolean,
) {
    if (!validSize(image) || !referenceConfirmed || referenceMm === null
        || !Number.isFinite(referenceMm) || referenceMm <= 0
        || marks.length !== 2 || !marks.every((point) => pointInImage(point, image))
        || !Number.isFinite(distances.faceWidthPx) || distances.faceWidthPx <= 0) return null;

    const referencePx = distance(marks[0], marks[1]);
    if (referencePx < Math.max(2, Math.min(image.width, image.height) * 0.04)) return null;

    const mmPerPx = referenceMm / referencePx;
    const estimatedWidthMm = distances.faceWidthPx * mmPerPx;
    const estimatedIrisMm = distances.irisDistancePx !== null && distances.irisDistancePx > 0
        ? distances.irisDistancePx * mmPerPx : null;

    if (!Number.isFinite(estimatedWidthMm) || estimatedWidthMm <= 0) return null;

    return {
        algorithmVersion,
        referenceLengthPx: referencePx,
        referenceLengthMm: referenceMm,
        estimatedWidthMm,
        estimatedIrisMm: estimatedIrisMm !== null && Number.isFinite(estimatedIrisMm) && estimatedIrisMm > 0
            ? estimatedIrisMm : null,
    };
}
