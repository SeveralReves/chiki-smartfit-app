<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Brand from './components/Brand.vue'
import Icon from './components/Icon.vue'
import { resetRequests, sampleId } from './data'

const route = useRoute()
const router = useRouter()
const menu = ref<HTMLDialogElement>()
const askReset = ref(false)
const notice = ref('')
const menuError = ref('')
const shortcuts = [
  { label: 'Inicio', to: '/' },
  { label: 'Primeros lentes', to: '/evaluacion/primeros-lentes' },
  { label: 'Renovación', to: '/evaluacion/renovacion' },
  {
    label: 'Resultado de evaluación',
    to: '/evaluacion/primeros-lentes?muestra=resultado',
  },
  { label: 'Panel administrativo', to: '/admin' },
  { label: 'Detalle de solicitud', to: '/admin/solicitudes/' + sampleId },
]

watch(
  () => route.fullPath,
  () => menu.value?.close(),
)

function openPresentation() {
  notice.value = ''
  askReset.value = false
  menuError.value = ''
  menu.value?.showModal()
}

function restore() {
  try {
    resetRequests()
    menu.value?.close()
    notice.value = 'Datos iniciales restaurados.'
    void router.push('/')
  } catch {
    menuError.value = 'No se pudo restaurar el almacenamiento de esta sesión.'
  }
}
</script>

<template>
  <a class="skip-link" href="#contenido">Ir al contenido</a>
  <header v-if="!route.path.startsWith('/admin')" class="site-header">
    <div class="site-width header-row">
      <Brand />
      <button
        class="presentation-toggle"
        type="button"
        @click="openPresentation"
      >
        <Icon name="presentation" :size="16" /><span>Modo presentación</span>
      </button>
    </div>
  </header>

  <RouterView v-slot="{ Component }">
    <component
      :is="Component"
      :key="route.fullPath"
      @open-presentation="openPresentation"
    />
  </RouterView>

  <footer v-if="!route.path.startsWith('/admin')" class="site-footer">
    <div class="site-width footer-row">
      <span><b>Chiki SmartFit</b> · Propuesta de SVR Data Technologies</span>
      <span>Demo comercial · Datos simulados</span>
    </div>
  </footer>

  <dialog
    ref="menu"
    class="presentation-dialog"
    aria-labelledby="presentation-title"
  >
    <div class="dialog-head">
      <div>
        <p class="eyebrow">Chiki SmartFit</p>
        <h2 id="presentation-title">Modo presentación</h2>
      </div>
      <button
        class="icon-button"
        aria-label="Cerrar"
        type="button"
        @click="menu?.close()"
      >
        <Icon name="x" />
      </button>
    </div>
    <nav v-if="!askReset" aria-label="Atajos de la demo" class="shortcuts">
      <RouterLink
        v-for="item in shortcuts"
        :key="item.to"
        :to="item.to"
        @click="menu?.close()"
        >{{ item.label }} <Icon name="arrow-up-right" :size="17"
      /></RouterLink>
      <button type="button" class="link-button" @click="askReset = true">
        <Icon name="rotate-ccw" :size="16" /> Restaurar datos iniciales
      </button>
    </nav>
    <div v-else class="restore">
      <p>
        Se eliminarán las solicitudes y revisiones creadas en este navegador.
        Volverán los cuatro ejemplos iniciales.
      </p>
      <p v-if="menuError" role="alert">{{ menuError }}</p>
      <div class="button-row">
        <button
          type="button"
          class="button secondary"
          @click="askReset = false"
        >
          Cancelar</button
        ><button type="button" class="button primary" @click="restore">
          Restaurar demo
        </button>
      </div>
    </div>
  </dialog>
  <button v-if="notice" type="button" class="toast" @click="notice = ''">
    <Icon name="check" :size="17" /> {{ notice }} <Icon name="x" :size="16" />
  </button>
</template>
