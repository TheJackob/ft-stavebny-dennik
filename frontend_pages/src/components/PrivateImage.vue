<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { photo } from '../api'

  const props = defineProps<{ name: string; alt: string }>()
  const url = ref('')
  const failed = ref(false)

  watch(
    () => props.name,
    async (name, _oldName, onCleanup) => {
      let cancelled = false
      onCleanup(() => {
        cancelled = true
        URL.revokeObjectURL(url.value)
      })

      url.value = ''
      failed.value = false

      try {
        const blob = await photo(name)
        if (!cancelled) url.value = URL.createObjectURL(blob)
      } catch {
        if (!cancelled) failed.value = true
      }
    },
    { immediate: true },
  )
</script>

<template>
  <img v-if="url" :src="url" :alt="alt" />
  <span v-else-if="failed" class="muted">Obrázok sa nenačítal.</span>
  <v-progress-circular v-else indeterminate color="primary" size="24" />
</template>

<style scoped>
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
</style>
