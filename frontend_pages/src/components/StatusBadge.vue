<script setup lang="ts">
  import { statuses } from '../types'
  defineProps<{ status: keyof typeof statuses }>()
  const colors = { planned: '#2957aa', active: '#097554', paused: '#935409', completed: '#50627c' }
</script>

<template>
  <v-chip
    size="small"
    :color="colors[status]"
    class="font-weight-bold"
    prepend-icon="mdi-circle-small"
  >
    {{ statuses[status] }}
  </v-chip>
</template>
