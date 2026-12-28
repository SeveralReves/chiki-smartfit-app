<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import FitIcon from './FitIcon.vue';
import { cameraError, freezeFrame, requestCamera, stopTracks } from '../measurement/camera';
import { calibrate, cardReferenceLengthMm } from '../measurement/calibration';
import type { FaceQuality, QualityReason } from '../measurement/face-quality';
import { mapDisplayPoint, type Point, type Size } from '../measurement/geometry';

const props = defineProps<{ renewal: boolean; iconUrl: string; calibrationEnabled?: boolean }>();

type CaptureState = 'idle' | 'opening' | 'live' | 'analyzing' | 'frozen';
const qualityMessages: Record<QualityReason, string> = {
    face_missing: 'No encontramos un rostro en la foto. Repite la captura mirando de frente.',
    multiple_faces: 'Aparece más de un rostro. Repite la captura con una sola persona en el cuadro.',
    landmarks_insufficient: 'No se distinguen los puntos necesarios. Despeja el rostro y repite la foto.',
    framing: 'Centra el rostro dentro de la guía. Aléjate un poco si la frente, el mentón o los lados quedan cerca del borde.',
    face_too_small: 'El rostro se ve muy pequeño. Acércate un poco y mantén la frente y el mentón dentro de la guía.',
    pose: 'Mira de frente a la cámara y mantén la cabeza recta antes de repetir.',
    lighting: 'La zona central está demasiado oscura o iluminada. Busca una luz más pareja y repite.',
};

const state = ref<CaptureState>('idle');
const error = ref('');
const mirrored = ref(true);
const video = ref<HTMLVideoElement>();
const photo = ref<HTMLCanvasElement>();
const stage = ref<HTMLElement>();
const takeButton = ref<HTMLButtonElement>();
const firstControl = ref<HTMLElement>();
const frame = ref<Size>({ width: 0, height: 0 });
const quality = shallowRef<FaceQuality>();
const marks = ref<Point[]>([]);
const cursor = ref<Point>();
const referenceConfirmed = ref(false);
const renewalConfirmed = ref(false);
const automaticMarks = ref(false);
const cardStatus = ref<'idle' | 'searching' | 'found' | 'unresolved' | 'unavailable'>('idle');

let stream: MediaStream | null = null;
let operation = 0;

const captureDistances = computed(() => quality.value?.quality === 'valid' && !props.renewal
    ? quality.value.distances
    : null);
const canMark = computed(() => state.value === 'frozen' && !!captureDistances.value && props.calibrationEnabled);
const result = computed(() => canMark.value && captureDistances.value
    ? calibrate(frame.value, captureDistances.value, marks.value, cardReferenceLengthMm, referenceConfirmed.value)
    : null);
const status = computed(() => {
    switch (state.value) {
        case 'opening': return 'Esperando acceso a la cámara…';
        case 'live': return 'Mira de frente y deja espacio alrededor de la frente, el mentón y los lados del rostro.';
        case 'analyzing': return 'Analizando la foto en este dispositivo…';
        case 'frozen':
            if (quality.value?.quality !== 'valid') return 'La captura necesita revisión.';
            if (props.renewal) return 'Foto congelada. Revisa que la montura y el rostro se vean bien.';
            return canMark.value ? 'Foto congelada. Marca la referencia en esta imagen.' : 'Foto congelada. Puedes revisar las distancias en píxeles.';
        default: return 'La cámara se activa cuando pulses «Activar cámara».';
    }
});

function stopStream() {
    const current = stream;
    stream = null;
    stopTracks(current);
    if (video.value) video.value.srcObject = null;
}

function clearCapture() {
    operation++;
    stopStream();
    if (photo.value) photo.value.width = photo.value.height = 0;
    frame.value = { width: 0, height: 0 };
    quality.value = undefined;
    marks.value = [];
    automaticMarks.value = false;
    cardStatus.value = 'idle';
    cursor.value = undefined;
    referenceConfirmed.value = false;
    renewalConfirmed.value = false;
    error.value = '';
    state.value = 'idle';
}

function updatePreviewSize() {
    const preview = video.value;
    if (stream && preview?.videoWidth && preview.videoHeight) {
        frame.value = { width: preview.videoWidth, height: preview.videoHeight };
    }
}

async function openCamera() {
    if (state.value !== 'idle' || !video.value) return;

    const videoElement = video.value;
    const request = ++operation;
    error.value = '';
    state.value = 'opening';
    try {
        const acquired = await requestCamera();
        if (request !== operation) {
            stopTracks(acquired);
            return;
        }

        stream = acquired;
        const track = acquired.getVideoTracks()[0];
        if (!track) throw new DOMException('', 'NotFoundError');

        track.addEventListener('ended', () => {
            if (stream !== acquired) return;
            clearCapture();
            error.value = 'La cámara se desconectó. Puedes volver a activarla.';
        }, { once: true });

        videoElement.muted = true;
        videoElement.srcObject = acquired;
        await videoElement.play();
        if (request !== operation) return;

        updatePreviewSize();
        state.value = 'live';
        void nextTick(() => takeButton.value?.focus());
    } catch (failure) {
        if (request !== operation) return;
        clearCapture();
        error.value = cameraError(failure);
    }
}

async function takePhoto() {
    if (state.value !== 'live' || !video.value || !photo.value) return;

    const request = ++operation;
    const still = photo.value;
    let sample: Uint8ClampedArray;
    try {
        sample = freezeFrame(video.value, still);
    } catch {
        clearCapture();
        error.value = 'La cámara aún no entregó una imagen. Actívala y espera a que aparezca la vista previa.';
        return;
    }

    frame.value = { width: still.width, height: still.height };
    state.value = 'analyzing';
    stopStream();

    try {
        const { createFaceDetector } = await import('../measurement/landmarker');
        if (request !== operation) return;
        const detector = await createFaceDetector();
        try {
            if (request !== operation) return;
            quality.value = detector.assess(still, sample);
        } finally {
            detector.close();
        }

        if (quality.value?.quality === 'valid' && props.calibrationEnabled && !props.renewal) {
            cardStatus.value = 'searching';
            try {
                const { detectCard } = await import('../measurement/card-detection');
                const detected = await detectCard(still);
                if (request !== operation) return;
                cardStatus.value = detected ? 'found' : 'unresolved';
                if (detected) {
                    marks.value = detected;
                    automaticMarks.value = true;
                }
            } catch {
                if (request === operation) cardStatus.value = 'unavailable';
            }
        }
        if (request !== operation) return;
        state.value = 'frozen';
        void nextTick(() => (canMark.value ? stage.value : firstControl.value)?.focus());
    } catch {
        if (request !== operation) return;
        clearCapture();
        error.value = 'No pudimos analizar la foto. Comprueba que los archivos de medición estén disponibles y vuelve a intentar.';
    }
}

function repeatPhoto() {
    clearCapture();
    void openCamera();
}

function clearMarks() {
    marks.value = [];
    automaticMarks.value = false;
    referenceConfirmed.value = false;
}

function addMark(point: Point) {
    if (marks.value.length >= 2) clearMarks();
    marks.value = [...marks.value, point];
    referenceConfirmed.value = false;
}

function markOnPhoto(event: MouseEvent) {
    if (!canMark.value || !stage.value) return;
    const bounds = stage.value.getBoundingClientRect();
    const point = mapDisplayPoint(
        { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
        bounds,
        frame.value,
        mirrored.value,
    );

    if (point) addMark(point);
}

function moveCursor(event: KeyboardEvent) {
    if (!canMark.value || event.target !== stage.value) return;
    const { width, height } = frame.value;
    const current = cursor.value ?? { x: width / 2, y: height / 2 };
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        addMark(current);
        cursor.value = current;
        return;
    }

    const arrow: Record<string, Point> = {
        ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
        ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
    };
    const direction = arrow[event.key];
    if (!direction) return;

    event.preventDefault();
    const delta = event.shiftKey ? 1 : Math.max(1, Math.round(Math.min(width, height) / 50));
    cursor.value = {
        x: Math.min(width, Math.max(0, current.x + direction.x * delta * (mirrored.value ? -1 : 1))),
        y: Math.min(height, Math.max(0, current.y + direction.y * delta)),
    };
}

onMounted(() => window.addEventListener('pagehide', clearCapture));
onBeforeUnmount(() => {
    window.removeEventListener('pagehide', clearCapture);
    clearCapture();
});
</script>

<template>
    <div class="camera-capture">
        <div ref="stage" class="camera-capture__stage"
            :class="{ 'camera-capture__stage--mirror': mirrored, 'camera-capture__stage--marking': canMark }"
            :tabindex="canMark ? 0 : undefined" :role="canMark ? 'group' : undefined"
            :aria-label="canMark ? 'Foto congelada para marcar la tarjeta patrón' : undefined"
            :aria-describedby="canMark ? 'camera-mark-instructions' : undefined" @click="markOnPhoto" @keydown="moveCursor">
            <video v-show="state === 'opening' || state === 'live'" ref="video" class="camera-capture__image" playsinline muted autoplay
                aria-label="Vista previa de la cámara" @resize="updatePreviewSize" />
            <canvas v-show="state === 'analyzing' || state === 'frozen'" ref="photo" class="camera-capture__image"
                aria-label="Foto congelada" />
            <svg v-if="canMark" class="camera-capture__overlay" :viewBox="`0 0 ${frame.width} ${frame.height}`"
                preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <line v-if="marks.length === 2" :x1="marks[0].x" :y1="marks[0].y" :x2="marks[1].x" :y2="marks[1].y"
                    vector-effect="non-scaling-stroke" />
                <circle v-for="(point, index) in marks" :key="index" :cx="point.x" :cy="point.y"
                    :r="frame.width / 95" vector-effect="non-scaling-stroke" />
                <circle v-if="cursor" class="camera-capture__cursor" :cx="cursor.x" :cy="cursor.y"
                    :r="frame.width / 90" vector-effect="non-scaling-stroke" />
            </svg>
            <div v-if="state === 'idle' || state === 'opening'" class="camera-capture__placeholder">
                <FitIcon name="camera" :sprite="iconUrl" :size="42" />
            </div>
            <svg v-if="state === 'live' && frame.width" class="camera-capture__guide"
                :viewBox="`0 0 ${frame.width} ${frame.height}`" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <ellipse :cx="frame.width / 2" :cy="frame.height / 2" :rx="frame.width * 0.22" :ry="frame.height * 0.39"
                    vector-effect="non-scaling-stroke" />
            </svg>
        </div>

        <p class="camera-capture__status" role="status">{{ status }}</p>
        <p v-if="error" class="fit-wizard__error" role="alert">{{ error }}</p>
        <p v-if="quality && quality.quality !== 'valid'" class="fit-wizard__error" role="alert">{{ qualityMessages[quality.reason] }}</p>
        <p v-if="quality && quality.quality !== 'valid' && calibrationEnabled && !renewal" class="camera-capture__instructions">
            Primero necesitamos una foto apta de una sola persona para buscar la tarjeta.
        </p>
        <p v-if="cardStatus === 'searching'" role="status">Buscando el borde de la tarjeta…</p>

        <div class="camera-capture__actions">
            <button v-if="state === 'idle'" type="button" class="smartfit-button" @click="openCamera">Activar cámara</button>
            <button v-if="state === 'live'" ref="takeButton" type="button" class="smartfit-button" @click="takePhoto">Tomar foto</button>
            <button v-if="state === 'opening' || state === 'live' || state === 'analyzing'" class="smartfit-button smartfit-button--secondary"
                type="button" @click="clearCapture">{{ state === 'live' ? 'Apagar cámara' : 'Cancelar' }}</button>
            <button v-if="state === 'frozen'" ref="firstControl" class="smartfit-button smartfit-button--secondary"
                type="button" @click="repeatPhoto">Repetir foto</button>
            <label v-if="state === 'live' || state === 'frozen'" class="fit-check">
                <input v-model="mirrored" type="checkbox"> Vista en espejo
            </label>
        </div>

        <template v-if="canMark">
            <p v-if="automaticMarks" class="camera-capture__instructions" role="status">
                Encontramos un posible borde de la tarjeta. Comprueba los puntos antes de confirmar.
            </p>
            <p v-else-if="cardStatus === 'unavailable'" class="camera-capture__instructions" role="status">
                No se pudo cargar la detección de tarjeta. Puedes marcar sus extremos manualmente.
            </p>
            <p v-else class="camera-capture__instructions" role="status">
                No encontramos un único borde de tarjeta fiable. Puedes marcar los extremos o repetir la foto.
            </p>
            <p id="camera-mark-instructions" class="camera-capture__instructions">
                Marca los dos extremos del mismo borde largo de la tarjeta de tamaño bancario. Ese borde mide 85,60 mm.
                Con teclado, enfoca la foto y mueve el punto con las flechas.
                Usa Enter para marcar y Mayús con las flechas para ajustar.
            </p>
            <p class="camera-capture__marks" aria-live="polite">{{ marks.length }} de 2 extremos marcados</p>
            <button v-if="marks.length" type="button" class="smartfit-button smartfit-button--secondary" @click="clearMarks">{{ automaticMarks ? 'Ajustar puntos manualmente' : 'Quitar marcas' }}</button>

            <label class="fit-check">
                <input v-model="referenceConfirmed" type="checkbox" :disabled="marks.length !== 2">
                Confirmo que marqué el borde largo de una tarjeta de tamaño bancario y que la tarjeta y el rostro
                se ven completos, de frente y aproximadamente a la misma profundidad.
            </label>
        </template>

        <p v-if="canMark && referenceConfirmed && !result" class="fit-wizard__error" role="alert">
            La referencia es demasiado pequeña o las marcas no son válidas. Verifica el borde y repite los puntos o la foto.
        </p>

        <div v-if="result" class="camera-capture__results" role="status">
            <strong>Estimación orientativa</strong>
            <dl>
                <dt>Ancho facial proyectado</dt><dd>{{ Math.round(result.estimatedWidthMm) }} mm</dd>
                <dt>Distancia proyectada entre iris</dt>
                <dd>{{ result.estimatedIrisMm !== null ? Math.round(result.estimatedIrisMm) + ' mm' : 'No disponible' }}</dd>
            </dl>
            <p>La posición y la profundidad del patrón influyen en la estimación. Una especialista debe verificarla.</p>
        </div>

        <div v-else-if="captureDistances && !calibrationEnabled" class="camera-capture__results" role="status">
            <strong>Distancias en la imagen</strong>
            <dl>
                <dt>Ancho facial proyectado</dt><dd>{{ Math.round(captureDistances.faceWidthPx) }} px</dd>
                <dt>Distancia proyectada entre iris</dt>
                <dd>{{ captureDistances.irisDistancePx !== null ? Math.round(captureDistances.irisDistancePx) + ' px' : 'No disponible' }}</dd>
            </dl>
            <p>Estos valores cambian con la distancia a la cámara y el encuadre.</p>
        </div>

        <div v-if="renewal && state === 'frozen' && quality?.quality === 'valid'" class="camera-capture__results">
            <label class="fit-check">
                <input v-model="renewalConfirmed" type="checkbox">
                Confirmo que la montura se ve puesta y el rostro está bien iluminado.
            </label>
            <p v-if="renewalConfirmed" aria-live="polite">Foto revisada en este dispositivo. La revisión profesional y el envío siguen pendientes.</p>
        </div>
    </div>
</template>
