<script setup lang="ts">
withDefaults(defineProps<{ name: string; sprite: string; size?: number }>(), { size: 24 });
</script>

<template>
    <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <use :href="`${sprite}#${name}`" />
    </svg>
</template>
