<script setup lang="ts">
import { onMounted, ref } from 'vue';

const ready = ref(false);

onMounted(() => {
    ready.value = true;
});
</script>

<template>
    <span role="status">{{ ready ? 'Entorno local disponible' : 'Cargando entorno local' }}</span>
</template>
