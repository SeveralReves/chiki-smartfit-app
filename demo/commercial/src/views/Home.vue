<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'
import Icon from '../components/Icon.vue'
import { heroPhoto } from '../data'

const hero = ref<HTMLElement>()
const artwork = ref<HTMLElement>()
let motion: ReturnType<typeof gsap.matchMedia> | undefined

onMounted(() => {
  motion = gsap.matchMedia()
  motion.add(
    '(prefers-reduced-motion: no-preference)',
    () => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro
        .from('.hero-copy > *', {
          y: 22,
          opacity: 0,
          stagger: 0.085,
          duration: 0.65,
        })
        .from(
          '.hero-art',
          { scale: 0.93, rotate: -3, opacity: 0, duration: 0.82 },
          0,
        )
        .from(
          '.lens-left',
          { x: 35, rotation: 5, duration: 0.95, ease: 'back.out(1.5)' },
          0.08,
        )
        .from(
          '.lens-right',
          { x: -35, rotation: -24, duration: 0.95, ease: 'back.out(1.5)' },
          0.08,
        )
        .from(
          '.hero-doodle',
          { scale: 0.45, opacity: 0, stagger: 0.08, duration: 0.55 },
          0.32,
        )

      gsap
        .timeline({ delay: 0.52 })
        .fromTo(
          '.lens-glint',
          { x: 0, xPercent: -125 },
          { xPercent: 125, duration: 0.9, ease: 'power2.inOut' },
        )
      gsap.to('.twinkle', {
        y: -9,
        rotation: 12,
        duration: 2.6,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      })
      gsap.to('.hero-sticker', {
        y: -5,
        duration: 3.3,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      })
    },
    hero.value,
  )

  motion.add(
    '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
    () => {
      const art = artwork.value
      const photo = art?.querySelector('.portrait-window img')
      const halo = art?.querySelector('.art-halo')
      if (!art || !photo || !halo) return

      const options = { duration: 0.65, ease: 'power3.out' }
      const photoX = gsap.quickTo(photo, 'x', options)
      const photoY = gsap.quickTo(photo, 'y', options)
      const haloX = gsap.quickTo(halo, 'x', options)
      const haloY = gsap.quickTo(halo, 'y', options)

      function move(event: PointerEvent) {
        if (event.pointerType !== 'mouse' || !art) return
        const bounds = art.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width - 0.5
        const y = (event.clientY - bounds.top) / bounds.height - 0.5
        photoX(x * 16)
        photoY(y * 16)
        haloX(x * -28)
        haloY(y * -28)
      }

      function settle() {
        photoX(0)
        photoY(0)
        haloX(0)
        haloY(0)
      }

      art.addEventListener('pointermove', move)
      art.addEventListener('pointerleave', settle)
      return () => {
        art.removeEventListener('pointermove', move)
        art.removeEventListener('pointerleave', settle)
      }
    },
    hero.value,
  )
})

onBeforeUnmount(() => motion?.revert())
</script>

<template>
  <main id="contenido" class="home">
    <section ref="hero" class="hero-band">
      <div class="site-width hero">
        <div class="hero-copy">
          <p class="eyebrow hero-label">
            <Icon name="sparkles" :size="17" /> Asistente de monturas infantiles
          </p>
          <h1>Pequeños lentes.<br /><em>Grandes aventuras.</em></h1>
          <p class="hero-intro">
            Explora qué talla de montura podría quedarle a tu chiki. Una
            especialista de Chiki Lentes podrá orientarte desde cualquier lugar
            de Venezuela.
          </p>
          <div class="hero-actions">
            <a class="button primary hero-action" href="#recorridos">
              Encuentra su talla <Icon name="arrow-right" :size="20" />
            </a>
            <p class="demo-note">
              <span></span> Demo interactiva · Medidas simuladas
            </p>
          </div>
        </div>

        <figure ref="artwork" class="hero-art">
          <span class="art-halo"></span>
          <div class="lens-outline lens-left"></div>
          <div class="lens-bridge"></div>
          <div class="lens-outline lens-right"></div>
          <div class="portrait-window">
            <img
              :src="heroPhoto"
              alt="Modelo ficticia con montura lila, sobre un fondo amarillo"
              width="960"
              height="1200"
              fetchpriority="high"
            />
            <span class="lens-glint" aria-hidden="true"></span>
          </div>
          <Icon
            name="sparkles"
            class="hero-doodle twinkle star-top"
            :size="65"
          />
          <Icon name="sparkles" class="hero-doodle star-bottom" :size="40" />
          <span class="hero-doodle art-dots"><i></i><i></i><i></i></span>
          <span class="hero-sticker"
            ><Icon name="glasses" :size="29" /><span
              >Asesoría en línea<br /><b>con Chiki Lentes</b></span
            ></span
          >
        </figure>
      </div>
    </section>

    <section id="recorridos" class="start-section">
      <div class="site-width">
        <div class="start-heading">
          <p class="eyebrow">Elige un recorrido</p>
          <h2>¿Por dónde empezamos?</h2>
        </div>
        <div class="journey-grid">
          <RouterLink class="journey renewal" to="/evaluacion/renovacion">
            <img
              class="journey-portrait"
              src="/media/recorrido-renovacion.webp"
              alt=""
              width="192"
              height="192"
            />
            <span
              ><strong>Mi pequeño ya utiliza lentes</strong
              ><small
                >Usa los números de su montura actual como punto de
                partida.</small
              ></span
            >
            <Icon class="journey-arrow" name="arrow-right" :size="23" />
          </RouterLink>
          <RouterLink class="journey first" to="/evaluacion/primeros-lentes">
            <img
              class="journey-portrait"
              src="/media/recorrido-primeros-lentes.webp"
              alt=""
              width="192"
              height="192"
            />
            <span
              ><strong>Son sus primeros lentes</strong
              ><small
                >Explora una talla candidata con una captura guiada de
                ejemplo.</small
              ></span
            >
            <Icon class="journey-arrow" name="arrow-right" :size="23" />
          </RouterLink>
        </div>
        <p class="home-assurance">
          <Icon name="shield-check" :size="17" /> Una especialista revisa la
          talla y el ajuste antes de recomendar una montura.
        </p>
      </div>
    </section>
  </main>
</template>
