import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api, withImages } from '../api'
import type { Project, ProjectSummary } from '../types'

export const useProjectStore = defineStore('projects', () => {
  const projects = ref<ProjectSummary[]>([])
  const project = ref<Project>()

  async function load() {
    projects.value = await api('/projects')
  }

  async function open(id: string) {
    project.value = await api('/projects/' + id)
  }

  async function save(data: Project, files: File[], removeCover: boolean): Promise<number> {
    const form = withImages({ ...data, removeCover }, files)
    const result = data.id
      ? await api('/projects/' + data.id, 'PUT', form)
      : await api('/projects', 'POST', form)
    return result.id
  }

  async function remove(id: number) {
    await api('/projects/' + id, 'DELETE')
  }
  
  return { projects, project, load, open, save, remove }
})
