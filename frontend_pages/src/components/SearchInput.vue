<script setup lang="ts">
  const query = defineModel<string>({ required: true })
  defineProps<{ label: string }>()
</script>

<template>
  <v-text-field
    :model-value="query"
    type="search"
    :placeholder="label"
    :aria-label="label"
    prepend-inner-icon="mdi-magnify"
    clearable
    @update:model-value="query = $event ?? ''"
  />
</template>
