import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { assessFace, hasUsableExposure, type FaceQuality } from './face-quality';

export async function createFaceDetector() {
    const assets = new URL('/smartfit/measurement/', window.location.origin);
    const files = await FilesetResolver.forVisionTasks(new URL('tasks-vision-0.10.21', assets).href);
    const detector = await FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: new URL('face-landmarker-float16-v1.task', assets).href, delegate: 'CPU' },
        runningMode: 'IMAGE',
        numFaces: 2,
        outputFacialTransformationMatrixes: true,
        outputFaceBlendshapes: false,
    });

    return {
        assess(photo: HTMLCanvasElement, sample: Uint8ClampedArray): FaceQuality {
            if (!hasUsableExposure(sample)) return { quality: 'insufficient', reason: 'lighting' };

            return assessFace(detector.detect(photo), photo);
        },
        close() {
            detector.close();
        },
    };
}
