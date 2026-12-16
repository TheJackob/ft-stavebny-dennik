<script setup lang="ts">
  import { ref } from 'vue'
  import type { Employee } from '../types'
  import { required } from '../utils'

  const props = defineProps<{ employee?: Employee; busy: boolean; error: string }>()
  const emit = defineEmits<{ save: [value: Employee]; cancel: [] }>()

  const form = ref<Employee>(
    props.employee
      ? { ...props.employee }
      : { id: 0, firstName: '', lastName: '', position: '', isActive: true },
  )
  
  async function submit(event: Promise<{ valid: boolean }>) {
    if ((await event).valid && !props.busy) emit('save', form.value)
  }
</script>

<template>
  <v-card class="panel">
    <v-form class="stack" validate-on="submit lazy" @submit.prevent="submit">
      <h2>{{ employee ? 'Upraviť zamestnanca' : 'Nový zamestnanec' }}</h2>
      <v-text-field v-model="form.firstName" label="Meno" maxlength="80" :rules="[required]" />
      <v-text-field v-model="form.lastName" label="Priezvisko" maxlength="80" :rules="[required]" />
      <v-text-field
        v-model="form.position"
        label="Pracovná pozícia"
        maxlength="100"
        :rules="[required]"
      />
      <v-alert v-if="error" type="error">{{ error }}</v-alert>
      <div class="actions justify-end">
        <v-btn variant="text" @click="emit('cancel')">Zrušiť</v-btn>
        <v-btn type="submit" color="primary" :loading="busy">Uložiť</v-btn>
      </div>
    </v-form>
  </v-card>
</template>
