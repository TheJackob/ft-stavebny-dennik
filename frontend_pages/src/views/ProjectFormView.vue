<script setup lang="ts">
  import { ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useProjectStore } from '../stores/projects'
  import { useEmployeeStore } from '../stores/employees'
  import type { Project } from '../types'
  import { errorText } from '../utils'

  import ProjectForm from '../components/ProjectForm.vue'
  import LoadState from '../components/LoadState.vue'

  const store = useProjectStore()
  const employees = useEmployeeStore()
  const router = useRouter()
  const id = String(useRoute().params.id || '')
  const busy = ref(false)
  const error = ref('')

  async function load() {
    await Promise.all([employees.load(), id ? store.open(id) : null])
  }

  async function save(project: Project, files: File[], removeCover: boolean) {
    busy.value = true

    try {
      const projectId = await store.save(project, files, removeCover)
      await router.push('/projects/' + projectId)
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
    }
  }
</script>

<template>
  <div class="wrap page form-page">
    <RouterLink class="back" :to="id ? '/projects/' + id : '/projects'">
      <v-icon icon="mdi-arrow-left"/>Späť {{ id ? 'na projekt' : 'na projekty' }}
    </RouterLink>

    <h1 class="mb-6">{{ id ? 'Upraviť projekt' : 'Nový projekt' }}</h1>

    <LoadState :load="load">
      <ProjectForm
        :project="id ? store.project : undefined"
        :busy="busy"
        :error="error"
        @save="save"
      />
    </LoadState>
  </div>
</template>
