import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api, withImages } from '../api'
import type { Entry, EntrySummary } from '../types'

export const useDiaryStore = defineStore('diary', () => {
  const entries = ref<EntrySummary[]>([])
  const entry = ref<Entry>()
  const dates = computed(() => entries.value.map((e) => e.date))

  function path(projectId: string) {
    return `/projects/${projectId}/entries` as const
  }
  
  async function load(projectId: string) {
    entries.value = await api(path(projectId))
  }

  async function open(projectId: string, id: string) {
    entry.value = await api(`${path(projectId)}/${id}`)
  }

  async function save(
    projectId: string,
    data: Entry,
    files: File[],
    removeImages: string[],
  ): Promise<number> {
    const form = withImages({ ...data, removeImages }, files)
    const url = path(projectId)
    const result = data.id
      ? await api(url + '/' + data.id, 'PUT', form)
      : await api(url, 'POST', form)
    return result.id
  }

  async function remove(projectId: string, id: number) {
    await api(path(projectId) + '/' + id, 'DELETE')
  }
  
  return { entries, entry, dates, load, open, save, remove }
})
