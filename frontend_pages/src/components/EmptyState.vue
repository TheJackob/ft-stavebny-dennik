<script setup lang="ts">
  defineProps<{ title: string; icon: string }>()
</script>

<template>
  <div class="panel text-center py-12">
    <v-icon :icon="icon" color="primary" size="42" />
    <h3 class="mt-4 mb-2">{{ title }}</h3>
    <div class="muted"><slot /></div>
  </div>
</template>
