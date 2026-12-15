<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import gsap from 'gsap'
import Icon from '../components/Icon.vue'
import FrameArt from '../components/FrameArt.vue'
import {
  aliases,
  cities,
  capturePhoto,
  catalog,
  flowLabel,
  matchingFrames,
  newId,
  saveRequest,
  simulate,
  type Dimensions,
  type Flow,
} from '../data'

const route = useRoute()
const router = useRouter()
const flow = route.params.tipo as Flow
const renewal = flow === 'renovacion'
const preview = route.query.muestra === 'resultado'
const steps = [
  'Datos',
  renewal ? 'Montura actual' : 'Preparación',
  'Captura',
  'Resultado',
  'Solicitud',
]
const step = ref(preview ? 3 : 0)
const alias = ref(preview ? 'Luna' : '')
const age = ref<number | ''>(preview ? 7 : '')
const city = ref(preview ? 'Valencia' : '')
const calibre = ref<number | ''>(preview ? 44 : '')
const bridge = ref<number | ''>(preview ? 16 : '')
const temple = ref<number | ''>(preview ? 115 : '')
const current = computed<Dimensions>(() => [
  Number(calibre.value),
  Number(bridge.value),
  Number(temple.value),
])
const ready = ref(false)
const busy = ref(false)
const captured = ref(false)
const phase = ref('')
const error = ref('')
const saving = ref(false)
const heading = ref<HTMLElement>()
const scanner = ref<HTMLElement>()
const favorites = ref<string[]>([])
const result = computed(() =>
  simulate(Number(age.value), renewal ? current.value : undefined),
)
const available = computed(() => matchingFrames(result.value))
const favoriteFrames = computed(() =>
  catalog.filter((frame) => favorites.value.includes(frame.id)),
)
const landmarks = renewal
  ? [
      [36, 45],
      [58, 46],
      [48, 55],
      [42, 64],
      [59, 64],
      [29, 52],
      [66, 55],
      [51, 74],
    ]
  : [
      [44, 42],
      [62, 42],
      [53, 52],
      [46, 60],
      [60, 60],
      [35, 51],
      [70, 51],
      [53, 70],
    ]
let timeline: ReturnType<typeof gsap.timeline> | undefined
let captureTimers: ReturnType<typeof setTimeout>[] = []

function sampleProfile() {
  alias.value = 'Luna'
  age.value = 7
  city.value = 'Valencia'
}

function sampleDimensions() {
  calibre.value = 44
  bridge.value = 16
  temple.value = 115
}

function stopCapture() {
  timeline?.kill()
  captureTimers.forEach(clearTimeout)
  captureTimers = []
}

onBeforeUnmount(stopCapture)

function startCapture() {
  stopCapture()
  captured.value = false
  busy.value = true
  phase.value = 'Mira al frente y alinea el rostro con el marco.'
  if (
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    scanner.value
  ) {
    timeline = gsap
      .timeline()
      .fromTo(
        scanner.value.querySelectorAll('.landmark'),
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, stagger: 0.085, duration: 0.33 },
      )
      .fromTo(
        scanner.value.querySelector('.scan-beam'),
        { top: '18%', opacity: 0 },
        { top: '78%', opacity: 1, duration: 1.8, ease: 'power1.inOut' },
        0,
      )
      .to(scanner.value.querySelector('.scan-beam'), {
        opacity: 0,
        duration: 0.3,
      })
  }
  captureTimers = [
    setTimeout(() => {
      phase.value = renewal
        ? 'Simulando la comparación con la montura actual…'
        : 'Simulando el análisis de proporciones…'
    }, 950),
    setTimeout(() => {
      busy.value = false
      captured.value = true
      phase.value = 'Captura de ejemplo lista.'
    }, 2350),
  ]
}

function go(next: number) {
  if (busy.value || saving.value) return
  favorites.value = favorites.value.filter((id) =>
    available.value.some((frame) => frame.id === id),
  )
  step.value = next
}

watch(step, () => {
  error.value = ''
  window.scrollTo({ top: 0, behavior: 'instant' })
})

function focusHeading() {
  heading.value?.focus({ preventScroll: true })
}

function toggleFavorite(id: string) {
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter((item) => item !== id)
    : [...favorites.value, id]
}

async function submit() {
  if (saving.value) return
  saving.value = true
  try {
    const id = newId()
    saveRequest({
      id,
      created: new Date().toISOString(),
      flow,
      alias: alias.value,
      age: Number(age.value),
      city: city.value,
      current: renewal ? current.value : undefined,
      result: result.value,
      favorites: [...favorites.value],
      status: 'Pendiente',
      correction: '',
      notes: '',
      feedback: [],
    })
    await router.push('/confirmacion/' + id)
  } catch {
    error.value = 'No pudimos guardar la solicitud en este navegador.'
    saving.value = false
  }
}
</script>

<template>
  <main id="contenido" class="wizard-layout">
    <div class="wizard-top">
      <RouterLink class="back-link" to="/"
        ><Icon name="arrow-left" :size="17" /> Inicio</RouterLink
      >
      <span class="flow-chip"
        ><Icon :name="renewal ? 'glasses' : 'scan-face'" :size="19" />
        {{ flowLabel[flow] }}</span
      >
    </div>
    <ol class="steps" aria-label="Progreso de la evaluación">
      <li
        v-for="(label, index) in steps"
        :key="label"
        :class="{ active: index === step, done: index < step }"
        :aria-current="index === step ? 'step' : undefined"
      >
        <span
          ><Icon v-if="index < step" name="check" :size="15" /><template
            v-else
            >{{ index + 1 }}</template
          ></span
        >
        <small>{{ label }}</small>
      </li>
    </ol>

    <Transition name="step" mode="out-in" @after-enter="focusHeading">
      <section
        :key="step"
        class="wizard-card"
        :class="{ 'result-card': step === 3 }"
      >
        <form v-if="step === 0" @submit.prevent="go(1)">
          <p class="eyebrow">Paso 1 de 5</p>
          <h1 ref="heading" tabindex="-1">Conozcamos a tu chiki</h1>
          <p>Elige un perfil ficticio para probar el recorrido.</p>
          <div class="form-grid">
            <label
              >Alias ficticio<select v-model="alias" required>
                <option disabled value="">Selecciona un alias</option>
                <option v-for="item in aliases" :key="item">{{ item }}</option>
              </select></label
            >
            <label
              >Edad de ejemplo <span>(años)</span
              ><input
                v-model.number="age"
                type="number"
                min="2"
                max="16"
                inputmode="numeric"
                required
                placeholder="Ej. 7"
            /></label>
            <label class="wide"
              >Ciudad del ejemplo<select v-model="city" required>
                <option disabled value="">Selecciona una ciudad</option>
                <option v-for="item in cities" :key="item">{{ item }}</option>
              </select></label
            >
          </div>
          <button class="link-button" type="button" @click="sampleProfile">
            <Icon name="sparkles" :size="16" /> Usar perfil de ejemplo
          </button>
          <div class="wizard-actions right">
            <button class="button primary" type="submit">
              Continuar <Icon name="arrow-right" :size="19" />
            </button>
          </div>
        </form>

        <form v-else-if="step === 1 && renewal" @submit.prevent="go(2)">
          <p class="eyebrow">Paso 2 de 5</p>
          <h1 ref="heading" tabindex="-1">Los números de su montura</h1>
          <p>
            Busca tres números en el interior de una varilla. En la demo puedes
            usar las medidas de muestra.
          </p>
          <div class="measure-guide">
            <FrameArt :frame="catalog[2]!" />
            <div class="temple-guide">
              <p class="eyebrow">Interior de la varilla</p>
              <div
                class="temple-marking"
                aria-label="Ejemplo: 44, 16 y 115 milímetros"
              >
                44 □ 16 — 115
              </div>
              <small>Calibre · Puente · Longitud de varilla</small>
            </div>
          </div>
          <div class="form-grid measures">
            <label
              >Calibre <span>(mm)</span
              ><input
                v-model.number="calibre"
                type="number"
                min="32"
                max="60"
                required
                placeholder="44"
            /></label>
            <label
              >Puente <span>(mm)</span
              ><input
                v-model.number="bridge"
                type="number"
                min="10"
                max="25"
                required
                placeholder="16"
            /></label>
            <label
              >Varilla <span>(mm)</span
              ><input
                v-model.number="temple"
                type="number"
                min="85"
                max="155"
                required
                placeholder="115"
            /></label>
          </div>
          <button class="link-button" type="button" @click="sampleDimensions">
            <Icon name="sparkles" :size="16" /> Usar medidas de ejemplo
          </button>
          <div class="wizard-actions">
            <button class="button secondary" type="button" @click="go(0)">
              <Icon name="arrow-left" :size="18" /> Atrás</button
            ><button class="button primary" type="submit">
              Continuar <Icon name="arrow-right" :size="19" />
            </button>
          </div>
        </form>

        <form v-else-if="step === 1" @submit.prevent="go(2)">
          <p class="eyebrow">Paso 2 de 5</p>
          <h1 ref="heading" tabindex="-1">Prepara la captura</h1>
          <p>Así se vería una foto guiada con una tarjeta de referencia.</p>
          <div class="prep-layout">
            <figure>
              <img
                :src="capturePhoto"
                alt="Retrato ficticio con una tarjeta verde junto a la mejilla"
                width="780"
                height="780"
              />
              <figcaption>Foto de ejemplo</figcaption>
            </figure>
            <ol class="prep-list">
              <li>
                <Icon name="focus" />
                <span
                  ><b>Rostro al frente</b
                  ><small
                    >Coloca el teléfono a la altura de los ojos.</small
                  ></span
                >
              </li>
              <li>
                <Icon name="credit-card" />
                <span
                  ><b>Tarjeta junto a la mejilla</b
                  ><small
                    >Usa una tarjeta lisa, del tamaño de una tarjeta bancaria,
                    en el mismo plano del rostro.</small
                  ></span
                >
              </li>
              <li>
                <Icon name="sparkles" />
                <span
                  ><b>Luz uniforme</b
                  ><small
                    >Busca una ventana de frente y evita sombras fuertes.</small
                  ></span
                >
              </li>
            </ol>
          </div>
          <label class="checkbox"
            ><input v-model="ready" type="checkbox" required /> Entiendo que se
            usará una foto de ejemplo.</label
          >
          <div class="wizard-actions">
            <button class="button secondary" type="button" @click="go(0)">
              <Icon name="arrow-left" :size="18" /> Atrás</button
            ><button class="button primary" type="submit">
              Continuar <Icon name="arrow-right" :size="19" />
            </button>
          </div>
        </form>

        <div v-else-if="step === 2">
          <p class="eyebrow">Paso 3 de 5</p>
          <h1 ref="heading" tabindex="-1">Captura guiada</h1>
          <p>La demo usa un retrato ficticio. Tu cámara permanece apagada.</p>
          <div
            ref="scanner"
            class="scanner"
            :class="{ scanning: busy, captured }"
          >
            <img
              :src="renewal ? '/media/renovacion.webp' : capturePhoto"
              :alt="
                renewal
                  ? 'Retrato ficticio con montura'
                  : 'Retrato ficticio con referencia física'
              "
              width="380"
              height="380"
            />
            <div class="scan-corners"></div>
            <div class="scan-beam"></div>
            <span
              v-for="[x, y] in landmarks"
              :key="x + '-' + y"
              class="landmark"
              :style="{ left: x + '%', top: y + '%' }"
            ></span>
            <span class="scan-tag"
              ><Icon name="camera" :size="15" /> Simulación</span
            >
          </div>
          <p class="scan-status" aria-live="polite">
            <Icon :name="captured ? 'circle-check' : 'focus'" :size="18" />
            {{ phase || 'Centra el rostro y mantén la mirada al frente.' }}
          </p>
          <div class="wizard-actions">
            <button
              class="button secondary"
              type="button"
              :disabled="busy"
              @click="go(1)"
            >
              <Icon name="arrow-left" :size="18" /> Atrás
            </button>
            <button
              v-if="!captured"
              class="button primary"
              type="button"
              :disabled="busy"
              @click="startCapture"
            >
              {{ busy ? 'Analizando…' : 'Simular captura' }}
              <Icon name="camera" :size="19" />
            </button>
            <button v-else class="button primary" type="button" @click="go(3)">
              Ver resultado <Icon name="arrow-right" :size="19" />
            </button>
          </div>
        </div>

        <div v-else-if="step === 3">
          <p class="eyebrow">Paso 4 de 5</p>
          <h1 ref="heading" tabindex="-1">Una talla para explorar</h1>
          <p>Resultado preliminar a partir de medidas de demostración.</p>
          <div class="result-banner">
            <span class="result-size"
              ><small>Talla candidata</small
              ><strong>{{ result.size }}</strong></span
            >
            <div>
              <h2>{{ result.action }}</h2>
              <p>
                Calibre candidato de <b>{{ result.range.join('–') }} mm</b>
              </p>
              <small v-if="renewal"
                >Calibre actual de ejemplo · {{ current[0] }} mm</small
              >
            </div>
          </div>
          <p class="inline-note">
            <Icon name="info" :size="18" /> Una especialista de Chiki Lentes
            debe confirmar la talla y el ajuste.
          </p>
          <div class="catalog-head">
            <div>
              <h2>Monturas de muestra</h2>
              <p>Elige tus favoritas entre las referencias de la demo.</p>
            </div>
            <span class="favorite-count"
              ><Icon name="heart" :size="17" /> {{ favorites.length }}</span
            >
          </div>
          <div class="frame-grid">
            <article
              v-for="frame in available"
              :key="frame.id"
              class="frame-card"
            >
              <FrameArt :frame="frame" />
              <button
                class="favorite"
                type="button"
                :class="{ selected: favorites.includes(frame.id) }"
                :aria-pressed="favorites.includes(frame.id)"
                :aria-label="'Favorita: ' + frame.brand + ' ' + frame.model"
                @click="toggleFavorite(frame.id)"
              >
                <Icon name="heart" :size="21" />
              </button>
              <div class="frame-info">
                <small>{{ frame.brand }}</small>
                <h3>{{ frame.model }}</h3>
                <p>
                  Talla {{ frame.size }} · Calibre {{ frame.dimensions[0] }} mm
                </p>
              </div>
            </article>
          </div>
          <div class="wizard-actions" :class="{ right: preview }">
            <button
              v-if="!preview"
              class="button secondary"
              type="button"
              @click="go(2)"
            >
              <Icon name="arrow-left" :size="18" /> Atrás</button
            ><button class="button primary" type="button" @click="go(4)">
              Revisar solicitud <Icon name="arrow-right" :size="19" />
            </button>
          </div>
        </div>

        <div v-else>
          <p class="eyebrow">Paso 5 de 5</p>
          <h1 ref="heading" tabindex="-1">Revisa tu solicitud</h1>
          <p>
            Así quedará registrada para que la especialista pueda revisarla.
          </p>
          <dl class="summary-list">
            <div>
              <dt>Perfil de ejemplo</dt>
              <dd>{{ alias }} · {{ age }} años · {{ city }}</dd>
            </div>
            <div>
              <dt>Recorrido</dt>
              <dd>{{ flowLabel[flow] }}</dd>
            </div>
            <div>
              <dt>Talla candidata</dt>
              <dd>{{ result.size }} · {{ result.range.join('–') }} mm</dd>
            </div>
            <div>
              <dt>Favoritas</dt>
              <dd>
                {{
                  favoriteFrames.map((frame) => frame.model).join(', ') ||
                  'Sin favoritas'
                }}
              </dd>
            </div>
          </dl>
          <p class="inline-note">
            <Icon name="info" :size="18" /> La solicitud se guarda en este
            navegador como parte de la demo.
          </p>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <div class="wizard-actions">
            <button class="button secondary" type="button" @click="go(3)">
              <Icon name="arrow-left" :size="18" /> Atrás</button
            ><button
              class="button primary"
              type="button"
              :disabled="saving"
              @click="submit"
            >
              Confirmar solicitud <Icon name="check" :size="19" />
            </button>
          </div>
        </div>
      </section>
    </Transition>
  </main>
</template>
