<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '../components/Icon.vue'
import { catalog, flowLabel, requests } from '../data'

const route = useRoute()
const request = computed(() =>
  requests.value.find((item) => item.id === route.params.id),
)
const dialog = ref<HTMLDialogElement>()
const favoriteNames = computed(() =>
  catalog
    .filter((frame) => request.value?.favorites.includes(frame.id))
    .map((frame) => frame.model)
    .join(', '),
)
const message = computed(() => {
  const item = request.value
  if (!item) return ''
  const favorites = favoriteNames.value
    ? ' Mis monturas favoritas son ' + favoriteNames.value + '.'
    : ''
  return (
    '¡Hola, Chiki Lentes! Quisiera asesoría sobre mi solicitud de demostración ' +
    item.id +
    ' (' +
    flowLabel[item.flow].toLowerCase() +
    '). La talla candidata es ' +
    item.result.size +
    ', con un calibre de ' +
    item.result.range.join('–') +
    ' mm.' +
    favorites +
    ' ¿Podrían revisar el ajuste?'
  )
})
</script>

<template>
  <main id="contenido" class="wizard-layout confirmation-layout">
    <section v-if="request" class="wizard-card confirmation">
      <div class="confirmation-heading">
        <span class="success-icon"><Icon name="check" :size="33" /></span>
        <p class="eyebrow">Solicitud registrada en la demo</p>
        <h1>¡Todo listo, {{ request.alias }}!</h1>
        <p>
          Tu solicitud está disponible en el panel de revisión de este
          navegador.
        </p>
        <span class="request-id">{{ request.id }}</span>
      </div>
      <dl class="summary-list">
        <div>
          <dt>Recorrido</dt>
          <dd>{{ flowLabel[request.flow] }}</dd>
        </div>
        <div>
          <dt>Talla candidata</dt>
          <dd>
            {{ request.result.size }} · {{ request.result.range.join('–') }} mm
          </dd>
        </div>
        <div>
          <dt>Monturas favoritas</dt>
          <dd>{{ favoriteNames || 'Sin favoritas' }}</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>{{ request.status }}</dd>
        </div>
      </dl>
      <div class="wizard-actions">
        <RouterLink class="button secondary" to="/">Volver al inicio</RouterLink
        ><button
          type="button"
          class="button primary"
          @click="dialog?.showModal()"
        >
          <Icon name="message-circle" :size="20" /> Simular WhatsApp
        </button>
      </div>
    </section>
    <section v-else class="wizard-card">
      <h1>Solicitud no disponible</h1>
      <p>Busca la solicitud desde el navegador donde se registró.</p>
      <RouterLink class="button primary" to="/">Volver al inicio</RouterLink>
    </section>

    <dialog
      ref="dialog"
      class="presentation-dialog"
      aria-labelledby="whatsapp-title"
    >
      <div class="dialog-head">
        <div>
          <p class="eyebrow">Vista previa</p>
          <h2 id="whatsapp-title">Mensaje de WhatsApp</h2>
        </div>
        <button
          type="button"
          class="icon-button"
          aria-label="Cerrar"
          @click="dialog?.close()"
        >
          <Icon name="x" />
        </button>
      </div>
      <p class="message-bubble">{{ message }}</p>
      <p class="inline-note">
        <Icon name="info" :size="18" /> Mensaje simulado. El texto queda en esta
        ventana.
      </p>
      <button class="button primary" type="button" @click="dialog?.close()">
        Cerrar vista previa
      </button>
    </dialog>
  </main>
</template>
