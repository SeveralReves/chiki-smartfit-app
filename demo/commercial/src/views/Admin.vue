<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import Brand from '../components/Brand.vue'
import Icon from '../components/Icon.vue'
import FrameArt from '../components/FrameArt.vue'
import {
  capturePhoto,
  catalog,
  dateLabel,
  flowLabel,
  requests,
  saveRequest,
  sizes,
  statuses,
  type Flow,
  type Size,
  type Status,
} from '../data'

defineEmits<{ 'open-presentation': [] }>()
const route = useRoute()
const isCatalog = route.path === '/admin/catalogo'
const detail = Boolean(route.params.id)
const request = computed(() =>
  requests.value.find((item) => item.id === route.params.id),
)
const search = ref('')
const statusFilter = ref<Status | ''>('')
const flowFilter = ref<Flow | ''>('')
const correction = ref<Size | ''>(request.value?.correction ?? '')
const status = ref<Status>(request.value?.status ?? 'Pendiente')
const notes = ref(request.value?.notes ?? '')
const feedback = ref('')
const saved = ref('')
const error = ref('')
const completed = computed(
  () => requests.value.filter((item) => item.status === 'Completada').length,
)
const review = computed(
  () => requests.value.filter((item) => item.status === 'En revisión').length,
)
const pending = computed(
  () => requests.value.length - completed.value - review.value,
)
const filtered = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('es-VE')
  return requests.value.filter(
    (item) =>
      (!statusFilter.value || item.status === statusFilter.value) &&
      (!flowFilter.value || item.flow === flowFilter.value) &&
      (!query ||
        [item.id, item.alias, item.city].some((value) =>
          value.toLocaleLowerCase('es-VE').includes(query),
        )),
  )
})
const shortlisted = computed(() =>
  catalog.filter((frame) => request.value?.favorites.includes(frame.id)),
)

function saveReview() {
  if (!request.value) return
  saved.value = ''
  error.value = ''
  const text = feedback.value.trim()
  try {
    saveRequest({
      ...request.value,
      status: status.value,
      correction: correction.value,
      notes: notes.value.trim(),
      feedback: text
        ? [...request.value.feedback, { date: new Date().toISOString(), text }]
        : request.value.feedback,
    })
    feedback.value = ''
    saved.value = 'Revisión guardada.'
  } catch {
    error.value = 'No se pudo guardar la revisión en este navegador.'
  }
}
</script>

<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <Brand />
      <p class="admin-nav-title">Espacio de revisión</p>
      <nav aria-label="Panel administrativo">
        <RouterLink to="/admin" :class="{ active: !isCatalog }"
          ><Icon name="layout-dashboard" :size="19" /> Solicitudes</RouterLink
        >
        <RouterLink to="/admin/catalogo" :class="{ active: isCatalog }"
          ><Icon name="layers" :size="19" /> Catálogo</RouterLink
        >
      </nav>
      <div class="admin-bottom">
        <button
          class="link-button"
          type="button"
          @click="$emit('open-presentation')"
        >
          <Icon name="presentation" :size="17" /> Modo presentación
        </button>
        <RouterLink to="/"
          ><Icon name="arrow-up-right" :size="17" /> Ir a la demo</RouterLink
        >
      </div>
    </aside>

    <main id="contenido" class="admin-main">
      <div class="admin-topbar">
        <span>Panel de asesoría</span
        ><span class="admin-demo"><i></i> Entorno demo</span>
      </div>

      <template v-if="isCatalog">
        <header class="admin-heading">
          <p class="eyebrow">Monturas infantiles</p>
          <h1>Catálogo de muestra</h1>
          <p>Modelos de referencia con tallas y dimensiones simuladas.</p>
        </header>
        <section class="admin-panel admin-catalog" aria-label="Monturas">
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Modelo</th>
                  <th>Marca</th>
                  <th>Talla</th>
                  <th>Calibre</th>
                  <th>Puente</th>
                  <th>Varilla</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="frame in catalog" :key="frame.id">
                  <td>
                    <div class="table-frame">
                      <FrameArt :frame="frame" /><b>{{ frame.model }}</b>
                    </div>
                  </td>
                  <td>{{ frame.brand }}</td>
                  <td>
                    <span class="size-chip">{{ frame.size }}</span>
                  </td>
                  <td>
                    <span class="dimension-label" aria-hidden="true"
                      >Calibre</span
                    >{{ frame.dimensions[0] }} mm
                  </td>
                  <td>
                    <span class="dimension-label" aria-hidden="true"
                      >Puente</span
                    >{{ frame.dimensions[1] }} mm
                  </td>
                  <td>
                    <span class="dimension-label" aria-hidden="true"
                      >Varilla</span
                    >{{ frame.dimensions[2] }} mm
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <template v-else-if="detail && request">
        <RouterLink class="back-link admin-back" to="/admin"
          ><Icon name="arrow-left" :size="16" /> Solicitudes</RouterLink
        >
        <header class="admin-heading detail-heading">
          <div>
            <p class="eyebrow">
              {{ request.id }} · {{ flowLabel[request.flow] }}
            </p>
            <h1>Evaluación de {{ request.alias }}</h1>
            <p>
              Perfil ficticio · {{ request.age }} años · {{ request.city }} ·
              {{ dateLabel(request.created) }}
            </p>
          </div>
          <span
            class="status-badge"
            :class="'status-' + statuses.indexOf(request.status)"
            >{{ request.status }}</span
          >
        </header>

        <div class="detail-grid">
          <div class="detail-stack">
            <section class="admin-panel detail-panel">
              <h2>Captura y medidas de ejemplo</h2>
              <div class="detail-capture">
                <figure>
                  <img
                    :src="
                      request.flow === 'renovacion'
                        ? '/media/renovacion.webp'
                        : capturePhoto
                    "
                    alt="Retrato ficticio usado en la evaluación simulada"
                    width="780"
                    height="780"
                  />
                  <figcaption>Captura simulada</figcaption>
                </figure>
                <dl class="summary-list">
                  <div>
                    <dt>Ancho facial estimado</dt>
                    <dd>{{ request.result.face }} mm</dd>
                  </div>
                  <div v-if="request.current">
                    <dt>Montura actual</dt>
                    <dd>{{ request.current.join(' / ') }} mm</dd>
                  </div>
                  <div>
                    <dt>Calibre candidato</dt>
                    <dd>{{ request.result.range.join('–') }} mm</dd>
                  </div>
                  <div>
                    <dt>Recomendación preliminar</dt>
                    <dd>
                      {{ request.result.action }} · {{ request.result.size }}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
            <section class="admin-panel detail-panel">
              <h2>Monturas seleccionadas</h2>
              <ul v-if="shortlisted.length" class="shortlist">
                <li v-for="frame in shortlisted" :key="frame.id">
                  <FrameArt :frame="frame" /><span
                    ><b>{{ frame.brand }} {{ frame.model }}</b
                    ><small
                      >Talla {{ frame.size }} ·
                      {{ frame.dimensions.join(' / ') }} mm</small
                    ></span
                  >
                </li>
              </ul>
              <p v-else class="muted">La solicitud llegó sin favoritas.</p>
            </section>
          </div>

          <section class="admin-panel detail-panel review-panel">
            <h2>Revisión profesional</h2>
            <p class="muted">
              Registra el criterio de la especialista para este caso de ejemplo.
            </p>
            <form class="review-form" @submit.prevent="saveReview">
              <label
                >Estado<select v-model="status">
                  <option v-for="item in statuses" :key="item">
                    {{ item }}
                  </option>
                </select></label
              >
              <label
                >Corrección manual de talla<select v-model="correction">
                  <option value="">Sin corrección</option>
                  <option v-for="size in sizes" :key="size">{{ size }}</option>
                </select></label
              >
              <label
                >Observaciones profesionales<textarea
                  v-model="notes"
                  rows="3"
                  maxlength="500"
                  placeholder="Escribe una observación de ejemplo"
                ></textarea>
              </label>
              <label
                >Nuevo feedback<textarea
                  v-model="feedback"
                  rows="2"
                  maxlength="300"
                  placeholder="Registra un ajuste o comprobación de ejemplo"
                ></textarea>
              </label>
              <button class="button primary" type="submit">
                <Icon name="check" :size="17" /> Guardar revisión
              </button>
              <p v-if="saved" class="saved" role="status">{{ saved }}</p>
              <p v-if="error" class="error" role="alert">{{ error }}</p>
            </form>
            <div class="feedback-log">
              <h3>Historial de feedback</h3>
              <p v-if="!request.feedback.length" class="muted">
                Todavía no hay feedback.
              </p>
              <ul v-else>
                <li
                  v-for="(item, index) in [...request.feedback].reverse()"
                  :key="index"
                >
                  <small>{{ dateLabel(item.date) }}</small>
                  <p>{{ item.text }}</p>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </template>

      <section v-else-if="detail" class="admin-panel detail-panel">
        <h1>Solicitud no disponible</h1>
        <RouterLink to="/admin" class="back-link"
          ><Icon name="arrow-left" :size="16" /> Ver solicitudes</RouterLink
        >
      </section>

      <template v-else>
        <header class="admin-heading">
          <p class="eyebrow">Evaluaciones SmartFit</p>
          <h1>Solicitudes</h1>
          <p>
            Consulta las evaluaciones y registra la revisión de cada talla
            candidata.
          </p>
        </header>
        <div class="metrics">
          <div>
            <Icon name="clipboard-list" :size="22" /><span
              >Total de solicitudes</span
            ><strong>{{ requests.length }}</strong>
          </div>
          <div>
            <Icon name="clock" :size="22" /><span>Pendientes</span
            ><strong>{{ pending }}</strong>
          </div>
          <div>
            <Icon name="scan-line" :size="22" /><span>En revisión</span
            ><strong>{{ review }}</strong>
          </div>
          <div>
            <Icon name="circle-check" :size="22" /><span>Completadas</span
            ><strong>{{ completed }}</strong>
          </div>
        </div>
        <section class="admin-panel request-panel" aria-labelledby="list-title">
          <div class="list-head">
            <h2 id="list-title">Evaluaciones registradas</h2>
            <span
              >{{ filtered.length }}
              {{ filtered.length === 1 ? 'solicitud' : 'solicitudes' }}</span
            >
          </div>
          <div class="filters">
            <label class="search"
              ><Icon name="search" :size="19" /><input
                v-model="search"
                type="search"
                aria-label="Buscar solicitudes"
                placeholder="Buscar por alias, ID o ciudad"
            /></label>
            <select v-model="statusFilter" aria-label="Filtrar por estado">
              <option value="">Todos los estados</option>
              <option v-for="item in statuses" :key="item">{{ item }}</option>
            </select>
            <select v-model="flowFilter" aria-label="Filtrar por recorrido">
              <option value="">Todos los recorridos</option>
              <option
                v-for="(label, type) in flowLabel"
                :key="type"
                :value="type"
              >
                {{ label }}
              </option>
            </select>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Solicitud</th>
                  <th>Recorrido</th>
                  <th>Talla candidata</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th><span class="sr-only">Abrir</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filtered" :key="item.id">
                  <td>
                    <RouterLink
                      class="table-link"
                      :to="'/admin/solicitudes/' + item.id"
                      ><b>{{ item.alias }}</b
                      ><small
                        >{{ item.id }} · {{ item.city }}</small
                      ></RouterLink
                    >
                  </td>
                  <td>{{ flowLabel[item.flow] }}</td>
                  <td>
                    <span class="size-chip">{{ item.result.size }}</span>
                  </td>
                  <td>
                    <span
                      class="status-badge"
                      :class="'status-' + statuses.indexOf(item.status)"
                      >{{ item.status }}</span
                    >
                  </td>
                  <td>{{ dateLabel(item.created) }}</td>
                  <td>
                    <RouterLink
                      class="table-open"
                      :aria-label="'Abrir ' + item.id"
                      :to="'/admin/solicitudes/' + item.id"
                      ><Icon name="chevron-right" :size="20"
                    /></RouterLink>
                  </td>
                </tr>
                <tr v-if="!filtered.length">
                  <td colspan="6" class="empty">
                    No hay solicitudes que coincidan con los filtros.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
