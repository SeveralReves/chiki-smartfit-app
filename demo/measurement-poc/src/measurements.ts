export type Point = { x: number; y: number };
export type Method = 'card' | 'pupil' | 'pixels';
export type Face = { left: Point; right: Point; iris1: Point; iris2: Point };
export type Trial = { facePx: number; pupilPx: number; scale: number | null };

export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export function positiveNumber(value: string) {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function measure(face: Face, method: Method, reference: number | null, marks: Point[]): Trial {
  const facePx = distance(face.left, face.right);
  const pupilPx = distance(face.iris1, face.iris2);
  let referencePx = 0;
  if (method === 'pupil') referencePx = pupilPx;
  if (method === 'card' && marks.length === 2) referencePx = distance(marks[0], marks[1]);
  const scale = reference !== null && referencePx >= 2 ? reference / referencePx : 0;
  const valid = scale > 0 && Number.isFinite(Math.max(facePx, pupilPx) * scale);
  return { facePx, pupilPx, scale: valid ? scale : null };
}

export function summarize(values: number[], actual: number | null) {
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variation = values.length > 1
    ? Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1))
    : null;
  const meanAbsoluteError = actual === null ? null
    : values.reduce((sum, value) => sum + Math.abs(value - actual), 0) / values.length;
  return { average, variation, meanAbsoluteError };
}
