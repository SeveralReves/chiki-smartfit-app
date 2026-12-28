export interface Point { x: number; y: number }
export interface Size { width: number; height: number }

export const distance = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

export function validSize(size: Size): boolean {
    return Number.isFinite(size.width) && Number.isFinite(size.height) && size.width > 0 && size.height > 0;
}

export function pointInImage(point: Point, size: Size): boolean {
    return Number.isFinite(point.x) && Number.isFinite(point.y)
        && point.x >= 0 && point.x <= size.width && point.y >= 0 && point.y <= size.height;
}

export function normalizedToPixels(point: Point, size: Size): Point {
    return { x: point.x * size.width, y: point.y * size.height };
}

// Centered object-fit, shared by the photo, the overlay and pointer hit testing.
export function mapDisplayPoint(
    point: Point,
    viewport: Size,
    image: Size,
    mirrored: boolean,
    fit: 'contain' | 'cover' = 'contain',
): Point | null {
    if (!validSize(viewport) || !validSize(image) || !pointInImage(point, viewport)) return null;

    const scales = [viewport.width / image.width, viewport.height / image.height];
    const scale = fit === 'contain' ? Math.min(...scales) : Math.max(...scales);
    const left = (viewport.width - image.width * scale) / 2;
    const top = (viewport.height - image.height * scale) / 2;
    const x = ((mirrored ? viewport.width - point.x : point.x) - left) / scale;
    const y = (point.y - top) / scale;

    return pointInImage({ x, y }, image) ? { x, y } : null;
}
