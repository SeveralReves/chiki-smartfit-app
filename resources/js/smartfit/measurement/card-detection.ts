import { distance, type Point } from './geometry';

type OpenCv = typeof import('@techstark/opencv-js');
let runtime: Promise<OpenCv> | undefined;

function loadOpenCv(): Promise<OpenCv> {
    runtime ??= new Promise<OpenCv>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/smartfit/measurement/opencv-4.10.0.js';
        const timeout = window.setTimeout(() => reject(new Error('OpenCV load timeout')), 20000);
        script.onerror = () => {
            clearTimeout(timeout);
            reject(new Error('OpenCV unavailable'));
        };
        script.onload = () => {
            try {
                const cv = (window as unknown as { cv: OpenCv & { then: (callback: (api: OpenCv) => void) => void } }).cv;
                cv.then((ready) => {
                    clearTimeout(timeout);
                    // This Emscripten release resolves its thenable to itself.
                    const api = { ...ready } as OpenCv & { then?: unknown };
                    delete api.then;
                    resolve(api);
                });
            } catch (error) {
                clearTimeout(timeout);
                reject(error);
            }
        };
        document.head.append(script);
    }).catch((error) => {
        runtime = undefined;
        throw error;
    });

    return runtime;
}

// Only a nearly frontal, rectangular ID-1 candidate can supply a proposed long edge.
export function cardEdge(points: Point[]): Point[] | null {
    if (points.length !== 4 || points.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.y))) return null;
    const lengths = points.map((point, index) => distance(point, points[(index + 1) % 4]));
    const longest = Math.max(...lengths);
    const shortest = Math.min(...lengths);
    if (shortest < 12 || longest / shortest < 1.45 || longest / shortest > 1.75) return null;

    for (let index = 0; index < 4; index++) {
        const a = points[index];
        const b = points[(index + 1) % 4];
        const c = points[(index + 2) % 4];
        const cosine = ((a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y))
            / (lengths[index] * lengths[(index + 1) % 4]);
        if (Math.abs(cosine) > 0.15) return null;
        if (Math.abs(lengths[index] - lengths[(index + 2) % 4]) / lengths[index] > 0.1) return null;
    }

    const index = lengths.indexOf(longest);
    return [points[index], points[(index + 1) % 4]];
}

export async function detectCard(photo: HTMLCanvasElement): Promise<Point[] | null> {
    const cv = await loadOpenCv();
    const scale = Math.min(1, 800 / Math.max(photo.width, photo.height));
    const resized = document.createElement('canvas');
    resized.width = Math.round(photo.width * scale);
    resized.height = Math.round(photo.height * scale);
    resized.getContext('2d')!.drawImage(photo, 0, 0, resized.width, resized.height);
    const source = cv.imread(resized);
    const gray = new cv.Mat();
    const edges = new cv.Mat();
    const contours = new cv.MatVector();
    const hierarchy = new cv.Mat();
    const candidates: { edge: Point[]; area: number; center: Point }[] = [];
    try {
        cv.cvtColor(source, gray, cv.COLOR_RGBA2GRAY);
        cv.GaussianBlur(gray, gray, new cv.Size(5, 5), 0);
        const imageArea = resized.width * resized.height;
        const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3, 3));
        try {
            // Low contrast edges and short gaps need a second pass on real camera images.
            for (const [low, high] of [[50, 150], [15, 45]]) {
                cv.Canny(gray, edges, low, high);
                cv.morphologyEx(edges, edges, cv.MORPH_CLOSE, kernel);
                cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);
                for (let i = 0; i < contours.size(); i++) {
                    const contour = contours.get(i);
                    const polygon = new cv.Mat();
                    try {
                        const area = Math.abs(cv.contourArea(contour));
                        if (area < imageArea * 0.008 || area > imageArea * 0.3) continue;
                        cv.approxPolyDP(contour, polygon, cv.arcLength(contour, true) * 0.025, true);
                        if (polygon.rows !== 4 || !cv.isContourConvex(polygon)) continue;
                        const points = Array.from({ length: 4 }, (_, index) => ({
                            x: polygon.data32S[index * 2], y: polygon.data32S[index * 2 + 1],
                        }));
                        if (points.some((point) => point.x < 3 || point.y < 3
                            || point.x > resized.width - 3 || point.y > resized.height - 3)) continue;
                        const edge = cardEdge(points);
                        if (!edge) continue;
                        const center = { x: points.reduce((sum, p) => sum + p.x, 0) / 4, y: points.reduce((sum, p) => sum + p.y, 0) / 4 };
                        if (candidates.some((candidate) => distance(candidate.center, center) < Math.sqrt(area) * 0.15
                            && Math.abs(candidate.area - area) / area < 0.2)) continue;
                        candidates.push({ edge, area, center });
                    } finally {
                        polygon.delete();
                        contour.delete();
                    }
                }
            }
        } finally {
            kernel.delete();
        }
        if (candidates.length !== 1) return null;
        return candidates[0].edge.map((point) => ({
            x: point.x * photo.width / resized.width, y: point.y * photo.height / resized.height,
        }));
    } finally {
        source.delete(); gray.delete(); edges.delete(); contours.delete(); hierarchy.delete();
    }
}
