<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { errorText } from '../utils'

  const props = defineProps<{ load: () => Promise<unknown> }>()
  const loading = ref(true)
  const error = ref('')

  async function refresh() {
    loading.value = true
    error.value = ''
    try {
      await props.load()
    } catch (e) {
      error.value = errorText(e)
    } finally {
      loading.value = false
    }
  }

  onMounted(refresh)
</script>

<template>
  <div v-if="loading" class="loading">
    <v-progress-circular color="primary" indeterminate aria-label="Načítavam" />
  </div>
  
  <v-alert v-else-if="error" type="error"
    >{{ error }} <v-btn variant="text" @click="refresh">Skúsiť znova</v-btn></v-alert
  >
  <slot v-else />
</template>
