<script setup lang="ts">
import icons from './lucide.json'
defineProps<{ name: keyof typeof icons; size?: number }>()
</script>

<template>
  <svg
    aria-hidden="true"
    :width="size || 24"
    :height="size || 24"
    viewBox="0 0 24 24"
    v-html="icons[name]"
  />
</template>
