import './style.css';
import { createDetector, readFace } from './landmarker';
import { distance, measure, positiveNumber, summarize, type Face, type Method, type Point, type Trial } from './measurements';

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const video = element<HTMLVideoElement>('video');
const overlay = element<HTMLCanvasElement>('overlay');
const context = overlay.getContext('2d')!;
const photo = document.createElement('canvas');
const photoContext = photo.getContext('2d')!;
const view = element('view');
const pose = element('pose');
const hint = element('camera-hint');
const method = element<HTMLSelectElement>('method');
const reference = element<HTMLInputElement>('reference');
const actualFace = element<HTMLInputElement>('actual-face');
const actualPupil = element<HTMLInputElement>('actual-pupil');
const open = element<HTMLButtonElement>('open-camera');
const close = element<HTMLButtonElement>('close-camera');
const take = element<HTMLButtonElement>('take-photo');
const save = element<HTMLButtonElement>('save-photo');
const retake = element<HTMLButtonElement>('retake');
const clear = element<HTMLButtonElement>('clear-points');

const limit = 5;
const trials: Trial[] = [];
const referenceValues = { card: '85,60', pupil: '' };
let selected: Method = 'card';
let detector: Awaited<ReturnType<typeof createDetector>> | undefined;
let stream: MediaStream | undefined;
let opening = false;
let cameraMessage = '';
let frameRequest = 0;
let lastFrame = -1;
let lastInference = -Infinity;
let tracking: ReturnType<typeof readFace> = null;
let captured: Face | null = null;
let marks: Point[] = [];

const decimal = new Intl.NumberFormat('es', { maximumFractionDigits: 2 });
const format = (value: number | null, unit: string) => value === null ? '—' : `${decimal.format(value)} ${unit}`;
const delta = (value: number, actual: number | null) => {
  if (actual === null) return '—';
  const difference = value - actual;
  const rounded = Math.round(difference * 100) / 100;
  return `${rounded > 0 ? '+' : ''}${format(rounded === 0 ? 0 : rounded, 'mm')}`;
};

function drawSegment(a: Point, b: Point, color: string) {
  const radius = Math.max(3, overlay.width / 160);
  context.strokeStyle = color;
  context.lineWidth = radius / 3;
  context.beginPath();
  context.moveTo(a.x, a.y);
  context.lineTo(b.x, b.y);
  context.stroke();
  for (const point of [a, b]) {
    context.beginPath();
    context.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    context.fillStyle = color;
    context.fill();
    context.strokeStyle = '#12182c';
    context.stroke();
  }
}

function paint() {
  context.clearRect(0, 0, overlay.width, overlay.height);
  if (captured) context.drawImage(photo, 0, 0);
  const face = captured ?? tracking?.face;
  if (face) {
    drawSegment(face.left, face.right, '#5ce4f1');
    drawSegment(face.iris1, face.iris2, '#bbabff');
  }
  if (marks.length) drawSegment(marks[0], marks[1] ?? marks[0], '#ffd081');
}

function updatePose() {
  const text = captured ? 'Foto capturada' : opening ? 'Abriendo cámara…'
    : stream ? tracking?.status ?? 'Buscando rostro…' : 'Cámara apagada';
  if (pose.textContent !== text) pose.textContent = text;
  pose.classList.toggle('ready', Boolean(captured || tracking?.ready));
  take.disabled = !tracking?.ready || trials.length === limit;
}

function renderControls() {
  const live = Boolean(stream);
  const draft = Boolean(captured);
  open.hidden = live && !opening;
  open.disabled = opening;
  close.hidden = !live || opening || draft;
  take.hidden = !live || opening || draft;
  save.hidden = !draft;
  retake.hidden = !draft;
  clear.hidden = !draft || selected !== 'card';
  clear.disabled = marks.length === 0;
  video.hidden = !live || opening || draft;
  overlay.hidden = (!live || opening) && !draft;
  element('placeholder').hidden = !overlay.hidden;
  view.classList.toggle('marking', draft && selected === 'card');
  element('card-legend').hidden = selected !== 'card';
  updatePose();

  if (cameraMessage && !draft) {
    hint.textContent = cameraMessage;
  } else if (draft && selected === 'card') {
    const text = marks.length === 0 ? 'Marca el primer extremo del borde de la referencia.'
      : marks.length === 1 ? 'Marca el otro extremo del mismo borde.'
      : distance(marks[0], marks[1]) < 2 ? 'Los puntos están demasiado cerca. Vuelve a marcarlos.'
      : 'Referencia marcada. Puedes mover la selección marcando de nuevo los dos extremos.';
    hint.textContent = text;
  } else if (draft) {
    hint.textContent = 'Revisa la medición antes de guardarla.';
  } else if (trials.length === limit) {
    hint.textContent = 'Serie completa. Reiníciala para hacer otras cinco capturas.';
  } else if (live && selected === 'card') {
    hint.textContent = 'Mira al lente y sostén la referencia junto al rostro, a la misma distancia de la cámara.';
  } else {
    hint.textContent = 'Coloca la cámara a la altura de los ojos. Mira al lente con el rostro de frente.';
  }
}

function renderResults() {
  const compareFace = selected !== 'pixels';
  const comparePupil = selected === 'card';
  const knownFace = compareFace ? positiveNumber(actualFace.value) : null;
  const knownPupil = comparePupil ? positiveNumber(actualPupil.value) : null;
  actualFace.disabled = !compareFace;
  actualPupil.disabled = !comparePupil;
  method.disabled = trials.length > 0;
  reference.disabled = trials.length > 0;

  const draft = element('draft');
  const pending = captured ? measure(captured, selected, positiveNumber(reference.value), marks) : null;
  draft.hidden = !pending;
  save.disabled = !pending || (selected !== 'pixels' && pending.scale === null) || trials.length === limit;
  if (pending) {
    const { facePx, pupilPx, scale } = pending;
    const faceValue = scale === null ? format(facePx, 'px') : format(facePx * scale, 'mm');
    const pupilValue = scale !== null && comparePupil ? format(pupilPx * scale, 'mm') : format(pupilPx, 'px');
    const note = selected === 'pupil' && scale !== null ? ' · La distancia pupilar fija la escala.'
      : selected !== 'pixels' && scale === null ? ' · Falta una referencia válida para convertir a mm.' : '';
    draft.textContent = `Vista previa · Ancho ${faceValue} · Iris ${pupilValue}${note}`;
  }

  element('count').textContent = `${trials.length} de ${limit} capturas guardadas`;
  element<HTMLButtonElement>('reset').disabled = trials.length === 0 && !captured;
  element('table-wrap').hidden = trials.length === 0;
  element('empty').hidden = trials.length > 0 || Boolean(pending);
  const explanation = element('comparison-help');
  explanation.hidden = trials.length === 0;
  explanation.textContent = selected === 'pupil'
    ? 'La distancia pupilar fija la escala. Su lectura en píxeles queda disponible como dato de captura. Δ = estimación menos medición real. σ = desviación estándar muestral.'
    : selected === 'pixels'
      ? 'σ = desviación estándar muestral. Usa una referencia para comparar con medidas físicas.'
      : 'Δ = estimación menos medición real. σ = desviación estándar muestral.';
  const body = element<HTMLTableSectionElement>('trials');
  body.replaceChildren();
  if (!trials.length) return;

  const widthUnit = compareFace ? 'mm' : 'px';
  const irisUnit = comparePupil ? 'mm' : 'px';
  const widths = trials.map((trial) => trial.facePx * (trial.scale ?? 1));
  const irises = trials.map((trial) => trial.pupilPx * (comparePupil ? trial.scale ?? 1 : 1));
  function row(label: string, values: string[], summary = false) {
    const tr = body.insertRow();
    tr.classList.toggle('summary', summary);
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    tr.append(heading);
    values.forEach((value) => { tr.insertCell().textContent = value; });
  }
  trials.forEach((_, index) => row(String(index + 1), [
    format(widths[index], widthUnit), format(irises[index], irisUnit),
    delta(widths[index], knownFace), delta(irises[index], knownPupil),
  ]));
  const width = summarize(widths, knownFace);
  const iris = summarize(irises, knownPupil);
  row('Promedio', [format(width.average, widthUnit), format(iris.average, irisUnit), '—', '—'], true);
  row('Variación (σ)', [format(width.variation, widthUnit), format(iris.variation, irisUnit), '—', '—'], true);
  row('Error absoluto medio', [
    format(width.meanAbsoluteError, 'mm'), format(iris.meanAbsoluteError, 'mm'), '—', '—',
  ], true);
}

function drawLive(time: number) {
  if (!stream || captured || !detector) return;
  try {
    if (video.readyState >= 2 && video.currentTime !== lastFrame && time - lastInference >= 65) {
      lastFrame = video.currentTime;
      lastInference = time;
      if (overlay.width !== video.videoWidth || overlay.height !== video.videoHeight) {
        overlay.width = video.videoWidth;
        overlay.height = video.videoHeight;
      }
      tracking = readFace(detector.detectForVideo(video, time), overlay.width, overlay.height);
      paint();
      updatePose();
    }
    frameRequest = requestAnimationFrame(drawLive);
  } catch (error) {
    console.error(error);
    stopCamera('Se interrumpió la detección. Vuelve a abrir la cámara.');
  }
}

function stopCamera(message = '') {
  cancelAnimationFrame(frameRequest);
  stream?.getTracks().forEach((track) => track.stop());
  stream = undefined;
  video.srcObject = null;
  tracking = null;
  cameraMessage = message;
  renderControls();
}

function releasePhoto() {
  captured = null;
  marks = [];
  photo.width = photo.height = 0;
  tracking = null;
  lastFrame = -1;
  paint();
  if (stream) frameRequest = requestAnimationFrame(drawLive);
  renderControls();
  renderResults();
}

open.addEventListener('click', async () => {
  if (opening || stream) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    stopCamera('La cámara requiere HTTPS o localhost y un navegador compatible.');
    return;
  }
  opening = true;
  cameraMessage = 'Concede acceso a la cámara para continuar.';
  renderControls();
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    stream.getVideoTracks()[0].addEventListener('ended', () => {
      stopCamera('La cámara se desconectó. Puedes volver a abrirla.');
    }, { once: true });
    video.srcObject = stream;
    cameraMessage = 'Cargando MediaPipe…';
    renderControls();
    detector ??= await createDetector();
    if (!stream) return;
    await video.play();
    lastFrame = -1;
    cameraMessage = '';
    frameRequest = requestAnimationFrame(drawLive);
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    const message = name === 'NotAllowedError' ? 'Permite el acceso a la cámara desde los ajustes del navegador e inténtalo de nuevo.'
      : name === 'NotFoundError' ? 'Conecta una cámara e inténtalo de nuevo.'
      : name === 'NotReadableError' ? 'Comprueba si otra aplicación está usando la cámara e inténtalo de nuevo.'
      : 'No se pudo iniciar la cámara o MediaPipe. Revisa la conexión e inténtalo de nuevo.';
    console.error(error);
    stopCamera(message);
  } finally {
    opening = false;
    renderControls();
  }
});

close.addEventListener('click', () => stopCamera());
window.addEventListener('pagehide', () => {
  stopCamera();
  if (captured) releasePhoto();
});

take.addEventListener('click', () => {
  if (!stream || !detector || !tracking?.ready || trials.length === limit) return;
  photo.width = video.videoWidth;
  photo.height = video.videoHeight;
  photoContext.drawImage(video, 0, 0);
  try {
    const result = readFace(detector.detectForVideo(photo, performance.now()), photo.width, photo.height);
    if (!result?.ready) {
      photo.width = photo.height = 0;
      cameraMessage = 'La foto no quedó centrada y frontal. Ajusta la posición y vuelve a capturar.';
      renderControls();
      return;
    }
    cancelAnimationFrame(frameRequest);
    cameraMessage = '';
    overlay.width = photo.width;
    overlay.height = photo.height;
    captured = result.face;
    paint();
    renderControls();
    renderResults();
  } catch (error) {
    console.error(error);
    photo.width = photo.height = 0;
    stopCamera('La captura se interrumpió. Vuelve a abrir la cámara.');
  }
});

overlay.addEventListener('click', (event) => {
  if (!captured || selected !== 'card') return;
  const rect = overlay.getBoundingClientRect();
  const point = {
    x: (event.clientX - rect.left) * overlay.width / rect.width,
    y: (event.clientY - rect.top) * overlay.height / rect.height,
  };
  if (marks.length === 2) marks = [];
  marks.push(point);
  paint();
  renderControls();
  renderResults();
});

clear.addEventListener('click', () => {
  marks = [];
  paint();
  renderControls();
  renderResults();
});

retake.addEventListener('click', releasePhoto);
save.addEventListener('click', () => {
  if (!captured || save.disabled) return;
  trials.push(measure(captured, selected, positiveNumber(reference.value), marks));
  releasePhoto();
  if (trials.length === limit) stopCamera();
});

element('reset').addEventListener('click', () => {
  trials.length = 0;
  if (captured) releasePhoto();
  renderControls();
  renderResults();
});

method.addEventListener('change', () => {
  if (selected !== 'pixels') referenceValues[selected] = reference.value;
  selected = method.value as Method;
  reference.value = selected === 'pixels' ? '' : referenceValues[selected];
  element('reference-field').hidden = selected === 'pixels';
  element('reference-label').textContent = selected === 'pupil'
    ? 'Distancia pupilar conocida (mm)' : 'Ancho de la referencia (mm)';
  element('method-help').textContent = selected === 'pupil'
    ? 'Introduce una distancia pupilar medida físicamente. Se usa como escala para estimar el ancho facial.'
    : selected === 'pixels'
      ? 'Puedes guardar una serie de distancias en píxeles.'
      : 'Coloca una tarjeta junto al rostro, a la misma distancia de la cámara y paralela a la imagen. En la foto, marca las dos esquinas de un mismo borde largo.';
  marks = [];
  paint();
  renderControls();
  renderResults();
});

[reference, actualFace, actualPupil].forEach((input) => input.addEventListener('input', renderResults));
renderControls();
renderResults();
