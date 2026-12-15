import { distance, type Face, type Point } from './measurements';

const runtime = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const model = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

type Detection = { faceLandmarks: Point[][]; facialTransformationMatrixes: { data: number[] }[] };
type Detector = { detectForVideo(frame: HTMLVideoElement | HTMLCanvasElement, time: number): Detection };
type Vision = {
  FilesetResolver: { forVisionTasks(path: string): Promise<unknown> };
  FaceLandmarker: { createFromOptions(files: unknown, options: {
    baseOptions: { modelAssetPath: string };
    runningMode: 'VIDEO';
    numFaces: number;
    outputFacialTransformationMatrixes: boolean;
  }): Promise<Detector> };
};

export async function createDetector() {
  const { FilesetResolver, FaceLandmarker }: Vision = await import(/* @vite-ignore */ `${runtime}/vision_bundle.mjs`);
  const files = await FilesetResolver.forVisionTasks(`${runtime}/wasm`);
  return FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: model },
    runningMode: 'VIDEO',
    numFaces: 1,
    outputFacialTransformationMatrixes: true,
  });
}

export function readFace(result: Detection, width: number, height: number) {
  const points = result.faceLandmarks[0];
  if (!points || points.length < 478) return null;
  const pixel = (index: number): Point => ({ x: points[index].x * width, y: points[index].y * height });
  const face = { left: pixel(234), right: pixel(454), iris1: pixel(468), iris2: pixel(473) } satisfies Face;
  const centerX = (points[234].x + points[454].x) / 2;
  const centerY = (points[10].y + points[152].y) / 2;
  const inFrame = [10, 152, 234, 454].every((index) => {
    const { x, y } = points[index];
    return x > 0.035 && x < 0.965 && y > 0.035 && y < 0.965;
  });
  if (!inFrame || Math.abs(centerX - 0.5) > 0.16 || Math.abs(centerY - 0.5) > 0.18) {
    return { face, ready: false, status: 'Centra el rostro' };
  }
  if (distance(face.left, face.right) < width * 0.18) {
    return { face, ready: false, status: 'Acércate un poco' };
  }

  // The rotation terms are used only as a pose check. Translation and depth are ignored.
  const matrix = result.facialTransformationMatrixes[0]?.data;
  const tilt = matrix?.length === 16 ? Math.atan2(Math.hypot(matrix[8], matrix[9]), Math.abs(matrix[10])) : Infinity;
  const eyeRoll = Math.atan2(Math.abs(face.iris2.y - face.iris1.y), Math.abs(face.iris2.x - face.iris1.x));
  if (!(tilt <= 15 * Math.PI / 180 && eyeRoll <= 10 * Math.PI / 180)) {
    return { face, ready: false, status: 'Mira de frente al lente' };
  }
  return { face, ready: true, status: 'Rostro centrado y frontal' };
}
