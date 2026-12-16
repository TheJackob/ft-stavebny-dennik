<script setup lang="ts">
  import { ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useProjectStore } from '../stores/projects'
  import { useDiaryStore } from '../stores/diary'
  import { useEmployeeStore } from '../stores/employees'
  import type { Entry } from '../types'
  import { errorText } from '../utils'

  import DiaryEntryForm from '../components/DiaryEntryForm.vue'
  import LoadState from '../components/LoadState.vue'

  const projects = useProjectStore()
  const diary = useDiaryStore()
  const employees = useEmployeeStore()
  const router = useRouter()
  const params = useRoute().params
  const id = String(params.id)
  const entryId = String(params.entryId || '')
  const busy = ref(false)
  const error = ref('')

  function load() {
    return Promise.all([
      projects.open(id),
      employees.load(),
      diary.load(id),
      entryId ? diary.open(id, entryId) : null,
    ])
  }

  async function save(entry: Entry, files: File[], removed: string[]) {
    busy.value = true

    try {
      const saved = await diary.save(id, entry, files, removed)
      await router.push('/projects/' + id + '/entries/' + saved)
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
    }
  }
</script>

<template>
  <div class="page wrap form-page">
    <RouterLink class="back" :to="'/projects/' + id">
      <v-icon icon="mdi-arrow-left" />Späť na projekt
    </RouterLink>
    
    <h1 class="mb-6">{{ entryId ? 'Upraviť záznam' : 'Nový záznam' }}</h1>
    <LoadState :load="load">
      <DiaryEntryForm
        v-if="projects.project"
        :project="projects.project"
        :entry="entryId ? diary.entry : undefined"
        :busy="busy"
        :error="error"
        @save="save"
      />
    </LoadState>
  </div>
</template>
