export async function requestCamera(): Promise<MediaStream> {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new DOMException('Camera unavailable in this context', 'SecurityError');
    }

    return navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
}

export function stopTracks(stream: MediaStream | null): void {
    stream?.getTracks().forEach((track) => track.stop());
}

export function cameraError(error: unknown): string {
    switch (error instanceof Error ? error.name : '') {
        case 'SecurityError':
            return 'La cámara requiere localhost o una conexión HTTPS y un navegador compatible.';
        case 'NotAllowedError':
            return 'El navegador no dio permiso. Habilita la cámara en los ajustes de este sitio y vuelve a intentar.';
        case 'NotFoundError':
        case 'OverconstrainedError':
            return 'No encontramos una cámara disponible. Conecta una y vuelve a intentar.';
        case 'NotReadableError':
            return 'No pudimos abrir la cámara. Comprueba si otra aplicación la está usando.';
        default:
            return 'La cámara no pudo iniciarse. Vuelve a intentar.';
    }
}

// Raw camera pixels stay in the canvas and are shared by the display and image-mode inference.
export function freezeFrame(video: HTMLVideoElement, photo: HTMLCanvasElement): Uint8ClampedArray {
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) throw new Error('Frame unavailable');

    photo.width = video.videoWidth;
    photo.height = video.videoHeight;
    const context = photo.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.drawImage(video, 0, 0);

    const sample = document.createElement('canvas');
    sample.width = sample.height = 24;
    const sampleContext = sample.getContext('2d');
    if (!sampleContext) throw new Error('Canvas unavailable');
    sampleContext.drawImage(photo, photo.width / 4, photo.height / 4, photo.width / 2, photo.height / 2, 0, 0, 24, 24);

    return sampleContext.getImageData(0, 0, 24, 24).data;
}
