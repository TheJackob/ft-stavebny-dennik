<script setup lang="ts">
  import { computed } from 'vue'
  import type { Employee } from '../types'
  import { required } from '../utils'

  const ids = defineModel<number[]>({ required: true })
  const props = defineProps<{ employees: Employee[]; attendance?: boolean }>()
  
  const options = computed(() =>
    props.employees.map((e) => ({
      value: e.id,
      title: e.firstName + ' ' + e.lastName + ' · ' + e.position + (e.isActive ? '' : ' (neaktívny)'),
    })),
  )
</script>

<template>
  <div>
    <v-autocomplete
      v-model="ids"
      :items="options"
      :rules="attendance ? [required] : []"
      multiple
      chips
      closable-chips
      :label="attendance ? 'Prítomní zamestnanci' : 'Tím projektu (voliteľné)'"
    />
    <p v-if="!options.length" class="muted mt-2">
      {{
        attendance
          ? 'Najprv priraďte k projektu aktívnych zamestnancov.'
          : 'V zozname nie sú aktívni zamestnanci.'
      }}
    </p>
  </div>
</template>
