<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { weather, type Entry, type Project } from '../types'
  import { useEmployeeStore } from '../stores/employees'
  import { useDiaryStore } from '../stores/diary'
  import { today, validDate, required } from '../utils'

  import EmployeeSelect from './EmployeeSelect.vue'
  import ImageUpload from './ImageUpload.vue'

  const props = defineProps<{ project: Project; entry?: Entry; busy: boolean; error: string }>()
  const emit = defineEmits<{ save: [entry: Entry, files: File[], removed: string[]] }>()

  const employees = useEmployeeStore()
  const diary = useDiaryStore()

  const files = ref<File[]>([])
  const removed = ref<string[]>([])
  const date = ref(props.entry?.date ?? today())
  const condition = ref(props.entry?.weather)
  const temperature = ref(props.entry?.temperature.toString() ?? '')
  const workStart = ref(props.entry?.workStart ?? '07:00')
  const workEnd = ref(props.entry?.workEnd ?? '15:30')
  const description = ref(props.entry?.description ?? '')
  const selected = ref([...(props.entry?.employeeIds ?? [])])
  const options = Object.entries(weather).map(([value, title]) => ({ value, title }))

  const team = computed(() =>
    employees.employees.filter(
      (e) =>
        (e.isActive && props.project.employeeIds.includes(e.id)) ||
        props.entry?.employeeIds.includes(e.id),
    ),
  )

  const duplicate = computed(
    () => date.value !== props.entry?.date && diary.dates.includes(date.value),
  )

  function validTemperature(value: string) {
    const n = Number(value)
    return (
      (n >= -80 && n <= 60 && Number.isInteger(n * 10)) ||
      'Zadajte teplotu od −80 do 60 °C na jedno desatinné miesto.'
    )
  }

  async function submit(event: Promise<{ valid: boolean }>) {
    if (!(await event).valid || duplicate.value || props.busy || !condition.value) return
    emit(
      'save',
      {
        id: props.entry?.id ?? 0,
        date: date.value,
        weather: condition.value,
        temperature: Number(temperature.value),
        workStart: workStart.value,
        workEnd: workEnd.value,
        description: description.value,
        employeeIds: selected.value,
        images: props.entry?.images ?? [],
      },
      files.value,
      removed.value,
    )
  }
</script>

<template>
  <v-form class="panel stack" validate-on="submit lazy" @submit.prevent="submit">
    <v-text-field
      v-model="date"
      type="date"
      label="Dátum"
      :rules="[validDate]"
      :error-messages="duplicate ? 'Pre tento deň už v projekte existuje záznam.' : ''"
    />
    
    <div class="pair">
      <v-select v-model="condition" label="Počasie" :items="options" :rules="[required]" />
      <v-text-field
        v-model="temperature"
        label="Teplota (°C)"
        type="number"
        step="0.1"
        :rules="[required, validTemperature]"
      />
    </div>

    <div class="pair">
      <v-text-field v-model="workStart" type="time" label="Začiatok práce" :rules="[required]" />
      <v-text-field
        v-model="workEnd"
        type="time"
        label="Koniec práce"
        :rules="[required, () => workEnd > workStart || 'Koniec práce musí byť po začiatku.']"
      />
    </div>

    <EmployeeSelect v-model="selected" :employees="team" attendance />

    <RouterLink v-if="!team.length" :to="'/projects/' + project.id + '/edit'">
      Upraviť tím projektu
    </RouterLink>

    <v-textarea
      v-model="description"
      rows="5"
      label="Popis vykonaných prác"
      :rules="[required]"
      maxlength="10000"
      auto-grow
    />

    <ImageUpload
      v-model:files="files"
      v-model:removed="removed"
      :existing="entry?.images ?? []"
      :limit="8"
    />

    <v-alert v-if="error" type="error">{{ error }}</v-alert>

    <div class="actions">
      <v-btn variant="text" :to="'/projects/' + project.id + (entry ? '/entries/' + entry.id : '')">
        Zrušiť
      </v-btn>

      <v-btn type="submit" color="primary" :loading="busy">
        {{ entry ? 'Uložiť zmeny' : 'Vytvoriť záznam' }}
      </v-btn>
    </div>
  </v-form>
</template>
