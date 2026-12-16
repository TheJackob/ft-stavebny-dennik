<script setup lang="ts">
  const open = defineModel<boolean>({ required: true })
  defineProps<{ title: string; button: string; busy: boolean }>()
  defineEmits<{ confirm: [] }>()
</script>

<template>
  <v-dialog v-model="open" max-width="450" :persistent="busy">
    <v-card class="panel stack">
      <h2>{{ title }}</h2>
      <p><slot /></p>
      <div class="actions justify-end">
        <v-btn variant="text" :disabled="busy" @click="open = false">Zrušiť</v-btn>
        <v-btn color="error" :loading="busy" @click="$emit('confirm')">{{ button }}</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>
