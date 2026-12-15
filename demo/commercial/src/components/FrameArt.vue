<script setup lang="ts">
import type { Frame } from '../data'
import { computed } from 'vue'
const props = defineProps<{ frame: Frame }>()
const samplePhoto = computed(
  () =>
    props.frame.photo ||
    '/media/montura-' +
      {
        bunny: 'uva',
        kitten: 'rosa',
        yd1608: 'uva',
        birdie: 'menta',
        arcade: 'azul',
        lsk22: 'rosa',
        lsk31: 'rosa',
        lsk24: 'azul',
      }[props.frame.id] +
      '.webp',
)
</script>

<template>
  <div class="frame-art" :style="{ '--frame-tone': frame.tone }">
    <img :src="samplePhoto" alt="" width="420" height="420" loading="lazy" />
  </div>
</template>
