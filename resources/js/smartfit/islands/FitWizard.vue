<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue';
import FitIcon from '../components/FitIcon.vue';
import CameraCapture from '../components/CameraCapture.vue';
import {
    validatePreparation,
    validateProfile,
    type CityOption,
    type FitFlow,
    type FitProfile,
    type FrameMarkings,
    type WizardErrors,
    type WizardStep,
} from './fit-wizard';

const props = defineProps<{
    flow: FitFlow;
    cities: CityOption[];
    homeUrl: string;
    iconUrl: string;
    preparationPhoto: string;
    calibrationEnabled?: boolean;
}>();

const renewal = props.flow === 'renewal';
const steps = ['Datos', renewal ? 'Montura actual' : 'Preparación', 'Captura', 'Resultado', 'Solicitud'];
const headings = {
    data: 'Conozcamos a tu chiki',
    preparation: renewal ? 'Los números de su montura' : 'Prepara la captura',
    capture: 'Captura guiada',
};
const frameFields = [
    { key: 'a', label: 'Calibre' },
    { key: 'dbl', label: 'Puente' },
    { key: 'temple', label: 'Varilla' },
] as const;

const step = ref<WizardStep>('data');
const stepIndex = computed(() => ['data', 'preparation', 'capture'].indexOf(step.value));
const profile = reactive<FitProfile>({ alias: '', age: '', city: '' });
const markings = reactive<FrameMarkings>({ a: '', dbl: '', temple: '', unreadable: false });
const consent = ref(false);
const errors = ref<WizardErrors>({});
const panel = ref<HTMLElement>();
const heading = ref<HTMLElement>();

function clearError(field: keyof WizardErrors) {
    delete errors.value[field];
}

function changeStep(next: WizardStep) {
    errors.value = {};
    step.value = next;
    void nextTick(() => {
        heading.value?.focus({ preventScroll: true });
        heading.value?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
}

function showErrors(nextErrors: WizardErrors) {
    errors.value = nextErrors;
    void nextTick(() => {
        const invalidField = panel.value?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)');
        (invalidField ?? panel.value?.querySelector<HTMLElement>('[role="alert"]'))?.focus();
    });
}

function continueWizard() {
    if (step.value === 'data') {
        const nextErrors = validateProfile(profile, props.cities);
        if (Object.keys(nextErrors).length > 0) {
            showErrors(nextErrors);
            return;
        }

        changeStep('preparation');
        return;
    }

    const nextErrors = validatePreparation(props.flow, markings, consent.value);
    if (Object.keys(nextErrors).length > 0) {
        showErrors(nextErrors);
        return;
    }

    changeStep('capture');
}

function goBack() {
    if (step.value === 'capture') {
        changeStep('preparation');
    } else {
        consent.value = false;
        changeStep('data');
    }
}
</script>

<template>
    <div class="fit-wizard__top">
        <a class="fit-wizard__back" :href="homeUrl">
            <FitIcon name="arrow-left" :sprite="iconUrl" :size="17" /> Inicio
        </a>
        <span class="fit-wizard__flow">
            <FitIcon :name="renewal ? 'glasses' : 'scan-face'" :sprite="iconUrl" :size="19" />
            {{ renewal ? 'Renovación' : 'Primeros lentes' }}
        </span>
    </div>

    <ol class="fit-steps" aria-label="Progreso de la evaluación">
        <li v-for="(label, index) in steps" :key="label" class="fit-steps__item"
            :class="{ 'fit-steps__item--current': index === stepIndex, 'fit-steps__item--complete': index < stepIndex }"
            :aria-current="index === stepIndex ? 'step' : undefined">
            <span class="fit-steps__number" aria-hidden="true">
                <FitIcon v-if="index < stepIndex" name="check" :sprite="iconUrl" :size="15" />
                <template v-else>{{ index + 1 }}</template>
            </span>
            <small>{{ label }}</small>
        </li>
    </ol>

    <section ref="panel" class="fit-wizard__card" aria-labelledby="wizard-heading">
        <p class="smartfit-eyebrow">Paso {{ stepIndex + 1 }} de {{ steps.length }}</p>
        <h1 id="wizard-heading" ref="heading" tabindex="-1">{{ headings[step] }}</h1>

        <form v-if="step !== 'capture'" novalidate @submit.prevent="continueWizard">
            <div v-if="step === 'data'" :key="step">
                <p class="fit-wizard__intro">Para empezar, completa los datos básicos de la evaluación.</p>
                <div class="fit-fields">
                    <div class="fit-fields__field">
                        <label for="fit-alias">Alias</label>
                        <input id="fit-alias" v-model="profile.alias" type="text" autocomplete="off" maxlength="80"
                            required :aria-invalid="!!errors.alias" aria-describedby="fit-alias-help"
                            @input="clearError('alias')">
                        <small id="fit-alias-help" class="fit-fields__help" :class="{ 'fit-fields__help--error': errors.alias }">
                            {{ errors.alias || 'Usa un nombre corto, sin apellidos.' }}
                        </small>
                    </div>
                    <div class="fit-fields__field">
                        <label for="fit-age">Edad <span>(opcional)</span></label>
                        <input id="fit-age" v-model="profile.age" type="text" inputmode="numeric"
                            autocomplete="off" maxlength="2" :aria-invalid="!!errors.age"
                            aria-describedby="fit-age-help" @input="clearError('age')">
                        <small id="fit-age-help" class="fit-fields__help" :class="{ 'fit-fields__help--error': errors.age }">
                            {{ errors.age || 'En años cumplidos.' }}
                        </small>
                    </div>
                    <div class="fit-fields__field fit-fields__field--wide">
                        <label for="fit-city">Ciudad</label>
                        <select id="fit-city" v-model="profile.city" required :disabled="!cities.length"
                            :aria-invalid="!!errors.city" :aria-describedby="errors.city || !cities.length ? 'fit-city-help' : undefined"
                            @change="clearError('city')">
                            <option disabled value="">{{ cities.length ? 'Selecciona una ciudad' : 'Ciudades sin configurar' }}</option>
                            <option v-for="city in cities" :key="city.id" :value="String(city.id)">{{ city.name }}</option>
                        </select>
                        <small v-if="errors.city || !cities.length" id="fit-city-help" class="fit-fields__help"
                            :class="{ 'fit-fields__help--error': errors.city }">
                            {{ errors.city || 'Aún no hay ciudades habilitadas. Intenta más adelante.' }}
                        </small>
                    </div>
                </div>
            </div>

            <div v-else :key="step">
                <template v-if="renewal">
                    <p class="fit-wizard__intro">Busca los números en el interior de una varilla. Escribe solo los que puedas leer.</p>
                    <div class="fit-marking">
                        <span class="fit-marking__art" aria-hidden="true"><FitIcon name="glasses" :sprite="iconUrl" :size="56" /></span>
                        <div>
                            <p class="smartfit-eyebrow fit-marking__label">Interior de la varilla</p>
                            <p class="fit-marking__numbers" aria-label="Ejemplo: 44, 16 y 115 milímetros">44 □ 16 — 115</p>
                            <small>Calibre · Puente · Longitud de varilla</small>
                        </div>
                    </div>
                    <div class="fit-fields fit-fields--measurements">
                        <div v-for="field in frameFields" :key="field.key" class="fit-fields__field">
                            <label :for="'fit-' + field.key">{{ field.label }} <span>(mm)</span></label>
                            <input :id="'fit-' + field.key" v-model="markings[field.key]" type="text" inputmode="decimal"
                                autocomplete="off" maxlength="7" :aria-invalid="!!errors[field.key]"
                                :aria-describedby="errors[field.key] ? 'fit-' + field.key + '-help' : undefined"
                                @input="clearError(field.key)">
                            <small v-if="errors[field.key]" :id="'fit-' + field.key + '-help'" class="fit-fields__help fit-fields__help--error">
                                {{ errors[field.key] }}
                            </small>
                        </div>
                    </div>
                    <label class="fit-check">
                        <input v-model="markings.unreadable" type="checkbox"
                            @change="clearError('a'); clearError('dbl')">
                        <span>No puedo leer el calibre o el puente.</span>
                    </label>
                </template>

                <template v-else>
                    <p v-if="calibrationEnabled" class="fit-wizard__intro">Ten a mano una tarjeta lisa de tamaño bancario, sin datos personales a la vista, y busca un lugar con buena luz.</p>
                    <p v-else class="fit-wizard__intro">Busca un lugar con buena luz para probar la captura y revisar las distancias en la imagen.</p>
                    <div class="fit-preparation" :class="{ 'fit-preparation--text': !calibrationEnabled }">
                        <figure v-if="calibrationEnabled">
                            <img :src="preparationPhoto" alt="Ilustración de una captura frontal con una tarjeta patrón lisa"
                                width="780" height="780">
                            <figcaption>Guía visual de la referencia.</figcaption>
                        </figure>
                        <ul class="fit-preparation__list">
                            <li v-if="calibrationEnabled"><FitIcon name="credit-card" :sprite="iconUrl" :size="20" /><span><strong>Usa una tarjeta patrón</strong><small>Colócala aproximadamente al mismo nivel del rostro, sin cubrir los ojos.</small></span></li>
                            <li><FitIcon name="sparkles" :sprite="iconUrl" :size="20" /><span><strong>Busca una luz pareja</strong><small>Evita las sombras fuertes o la luz directa detrás de tu chiki.</small></span></li>
                            <li><FitIcon name="scan-face" :sprite="iconUrl" :size="20" /><span><strong>Mira de frente</strong><small>Mantén la cabeza recta y el rostro visible.</small></span></li>
                        </ul>
                    </div>
                </template>

                <div class="fit-consent">
                    <p id="fit-consent-purpose">
                        La foto orientará la evaluación y permitirá a una especialista de Chiki Lentes revisar el ajuste.
                        Participar es voluntario. Puedes volver al inicio y solicitar orientación directamente a Chiki Lentes.
                    </p>
                    <label class="fit-check" for="fit-consent">
                        <input id="fit-consent" v-model="consent" type="checkbox" required
                            :aria-invalid="!!errors.consent"
                            :aria-describedby="errors.consent ? 'fit-consent-purpose fit-consent-error' : 'fit-consent-purpose'"
                            @change="clearError('consent')">
                        <span>Soy el representante y autorizo la captura para esta evaluación.</span>
                    </label>
                    <small v-if="errors.consent" id="fit-consent-error" class="fit-fields__help fit-fields__help--error">{{ errors.consent }}</small>
                </div>
            </div>

            <p v-if="Object.keys(errors).length" class="fit-wizard__error" role="alert" tabindex="-1">
                {{ errors.city && !cities.length ? errors.city : 'Revisa los campos indicados para continuar.' }}
            </p>
            <div class="fit-wizard__actions" :class="{ 'fit-wizard__actions--end': step === 'data' }">
                <button v-if="step !== 'data'" class="smartfit-button smartfit-button--secondary" type="button" @click="goBack">
                    <FitIcon name="arrow-left" :sprite="iconUrl" :size="18" /> Atrás
                </button>
                <button class="smartfit-button" type="submit">
                    Continuar <FitIcon name="arrow-right" :sprite="iconUrl" :size="19" />
                </button>
            </div>
        </form>

        <template v-else-if="consent">
            <p class="fit-wizard__intro">
                <template v-if="renewal">La foto con la montura puesta ayudará a la especialista a revisar el ajuste.</template>
                <template v-else-if="calibrationEnabled">La referencia física ayudará a orientar el ancho de la montura.</template>
                <template v-else>Revisa el ancho facial y la distancia entre iris en la imagen capturada.</template>
            </p>
            <CameraCapture :renewal="renewal" :icon-url="iconUrl" :calibration-enabled="calibrationEnabled" />
            <div class="fit-wizard__actions">
                <button class="smartfit-button smartfit-button--secondary" type="button" @click="goBack">
                    <FitIcon name="arrow-left" :sprite="iconUrl" :size="18" /> Atrás
                </button>
                <a class="smartfit-button" :href="homeUrl">Volver al inicio <FitIcon name="arrow-right" :sprite="iconUrl" :size="19" /></a>
            </div>
        </template>
    </section>
</template>
