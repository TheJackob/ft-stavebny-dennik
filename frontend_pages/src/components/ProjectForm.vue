<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { statuses, type Project } from '../types'
  import { today, required, validDate } from '../utils'

  import { useEmployeeStore } from '../stores/employees'
  import EmployeeSelect from './EmployeeSelect.vue'
  import ImageUpload from './ImageUpload.vue'

  const props = defineProps<{ project?: Project; busy: boolean; error: string }>()
  const emit = defineEmits<{ save: [project: Project, files: File[], removeCover: boolean] }>()
  const store = useEmployeeStore()
  const form = ref<Project>(
    props.project
      ? { ...props.project, employeeIds: [...props.project.employeeIds] }
      : {
          id: 0,
          name: '',
          description: '',
          location: '',
          status: 'planned',
          startDate: today(),
          endDate: null,
          employeeIds: [],
          imageUrl: null,
        },
  )

  const team = computed(() =>
    store.employees.filter((e) => e.isActive || props.project?.employeeIds.includes(e.id)),
  )

  const files = ref<File[]>([])
  const removed = ref<string[]>([])
  const options = Object.entries(statuses).map(([value, title]) => ({ value, title }))

  function validEnd(value: string) {
    if (!value) return true
    return (
      (validDate(value) === true && value >= form.value.startDate) ||
      'Ukončenie nesmie byť pred začiatkom.'
    )
  }

  async function submit(event: Promise<{ valid: boolean }>) {
    if ((await event).valid && !props.busy) {
      emit(
        'save',
        { ...form.value, endDate: form.value.endDate || null },
        files.value,
        removed.value.length > 0,
      )
    }
  }
</script>

<template>
  <v-form class="panel stack" validate-on="submit lazy" @submit.prevent="submit">
    <v-text-field v-model="form.name" label="Názov projektu" maxlength="120" :rules="[required]" />

    <div class="pair">
      <v-text-field
        v-model="form.location"
        label="Lokalita stavby"
        maxlength="160"
        :rules="[required]"
      />
      <v-select v-model="form.status" label="Stav projektu" :items="options" />
    </div>

    <v-textarea
      v-model="form.description"
      label="Popis projektu"
      rows="3"
      auto-grow
      maxlength="10000"
      :rules="[required]"
    />

    <div class="pair">
      <v-text-field
        v-model="form.startDate"
        type="date"
        label="Dátum začiatku"
        :rules="[validDate]"
      />
      <v-text-field
        v-model="form.endDate"
        type="date"
        label="Dátum ukončenia (voliteľné)"
        :min="form.startDate"
        :rules="[validEnd]"
      />
    </div>

    <EmployeeSelect v-model="form.employeeIds" :employees="team" />

    <ImageUpload
      v-model:files="files"
      v-model:removed="removed"
      :existing="project?.imageUrl ? [project.imageUrl] : []"
      :limit="1"
    />

    <v-alert v-if="error" type="error">{{ error }}</v-alert>

    <div class="actions">
      <v-btn variant="text" :to="project ? '/projects/' + project.id : '/projects'">Zrušiť</v-btn>
      <v-btn type="submit" color="primary" :loading="busy">
        {{ project ? 'Uložiť zmeny' : 'Vytvoriť projekt' }}
      </v-btn>
    </div>
  </v-form>
</template>
