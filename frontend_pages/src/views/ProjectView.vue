<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useProjectStore } from '../stores/projects'
  import { useEmployeeStore } from '../stores/employees'
  import { useDiaryStore } from '../stores/diary'
  import { displayDate, monthTitle, errorText } from '../utils'
  import type { EntrySummary } from '../types'

  import ProjectCover from '../components/ProjectCover.vue'
  import StatusBadge from '../components/StatusBadge.vue'
  import ConfirmDialog from '../components/ConfirmDialog.vue'
  import EmptyState from '../components/EmptyState.vue'
  import LoadState from '../components/LoadState.vue'
  import SearchInput from '../components/SearchInput.vue'
  import DiaryEntryCard from '../components/DiaryEntryCard.vue'
  import DiaryCalendar from '../components/DiaryCalendar.vue'

  const id = String(useRoute().params.id)
  const router = useRouter()
  const store = useProjectStore()
  const { project } = storeToRefs(store)
  const diary = useDiaryStore()
  const employees = useEmployeeStore()
  const confirm = ref(false)
  const busy = ref(false)
  const error = ref('')
  const query = ref('')
  const from = ref('')
  const to = ref('')
  const team = computed(() =>
    employees.employees.filter((e) => project.value?.employeeIds.includes(e.id)),
  )

  function load() {
    return Promise.all([store.open(id), diary.load(id), employees.load()])
  }

  const groups = computed(() => {
    const result: Record<string, EntrySummary[]> = {}
    const text = query.value.toLowerCase().trim()
    for (const entry of diary.entries) {
      if (from.value && entry.date < from.value) continue
      if (to.value && entry.date > to.value) continue
      if (!entry.description.toLowerCase().includes(text)) continue
      const month = entry.date.slice(0, 7)
      if (!result[month]) result[month] = []
      result[month].push(entry)
    }
    return result
  })

  function reset() {
    query.value = ''
    from.value = ''
    to.value = ''
  }

  async function remove() {
    busy.value = true

    try {
      await store.remove(Number(id))
      await router.replace('/projects')
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
      confirm.value = false
    }
  }
</script>

<template>
  <div class="page wrap">
    <RouterLink class="back" to="/projects">
      <v-icon icon="mdi-arrow-left"/>Späť na projekty
    </RouterLink>

    <LoadState :load="load">

      <section v-if="project" class="overview panel pa-0">
        <ProjectCover :id="project.id" :name="project.name" :image-url="project.imageUrl" />
        <div class="pa-6">
          <div class="actions mb-3">
            <StatusBadge :status="project.status" />

            <v-btn
              class="ml-auto"
              size="small"
              variant="tonal"
              color="primary"
              prepend-icon="mdi-pencil-outline"
              :to="'/projects/' + id + '/edit'"
              aria-label="Upraviť projekt"
            >
              Upraviť<span class="d-none d-sm-inline">&nbsp;projekt</span>
            </v-btn>

            <v-btn
              variant="text"
              size="small"
              icon="mdi-trash-can-outline"
              color="error"
              aria-label="Odstrániť projekt"
              @click="confirm = true"
            />
          </div>

          <h1>{{ project.name }}</h1>
          <div class="meta my-3">
            <span><v-icon icon="mdi-map-marker-outline" />{{ project.location }}</span>
            <span>
              <v-icon icon="mdi-calendar-blank-outline" />
              {{ displayDate(project.startDate) }}
              {{ project.endDate ? ' – ' + displayDate(project.endDate) : '' }}
            </span>
          </div>

          <p class="copy">{{ project.description }}</p>
          <details v-if="team.length" class="muted mt-3">
            <summary>Tím projektu ({{ team.length }})</summary>
            <p v-for="e in team" :key="e.id">
              {{ e.firstName }} {{ e.lastName }} · {{ e.position }}
              {{ e.isActive ? '' : '(neaktívny)' }}
            </p>
          </details>
        </div>
      </section>

      <v-alert v-if="error" type="error">{{ error }}</v-alert>
      <div class="title-row mt-9">
        <h2>Stavebný denník</h2>
        <v-btn color="primary" prepend-icon="mdi-plus" :to="'/projects/' + id + '/entries/new'">
          Nový záznam
        </v-btn>
      </div>
      <div class="diary">
        <div>
          <div v-for="(entries, month) in groups" :key="month" class="stack mb-6">
            <h3 class="actions">{{ monthTitle(month) }}<v-divider /></h3>
            <DiaryEntryCard
              v-for="entry in entries"
              :key="entry.id"
              :project-id="id"
              :entry="entry"
            />
          </div>

          <EmptyState
            v-if="!Object.keys(groups).length"
            icon="mdi-book-open-outline"
            :title="diary.entries.length ? 'Žiadne výsledky' : 'Denník je zatiaľ prázdny'"
          >
            {{
              diary.entries.length
                ? 'Skúste zmeniť filtre.'
                : 'Pridajte prvý záznam o vykonaných prácach.'
            }}
          </EmptyState>
        </div>

        <aside class="panel stack">
          <h3>Filtre záznamov</h3>

          <SearchInput v-model="query" label="Vyhľadať v popise prác" />

          <div class="dates">
            <v-text-field v-model="from" label="Od" type="date" density="compact" />
            <v-text-field v-model="to" label="Do" type="date" density="compact" />
          </div>

          <p v-if="from && to && to < from" class="text-error">Koniec rozsahu je pred začiatkom.</p>

          <DiaryCalendar v-model:from="from" v-model:to="to" :dates="diary.dates" />

          <v-btn
            variant="tonal"
            color="primary"
            prepend-icon="mdi-filter-remove-outline"
            @click="reset"
          >
            Zrušiť filtre
          </v-btn>
        </aside>
      </div>
      
      <ConfirmDialog
        v-model="confirm"
        title="Odstrániť projekt?"
        button="Odstrániť"
        :busy="busy"
        @confirm="remove"
      >
        Projekt, všetky jeho záznamy a fotografie sa natrvalo odstránia.
      </ConfirmDialog>
    </LoadState>
  </div>
</template>

<style scoped>
  .overview {
    display: grid;
    grid-template-columns: 30% minmax(0, 1fr);
    overflow: hidden;
  }
  
  .overview .cover {
    height: 100%;
    min-height: 220px;
  }

  .diary {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 386px;
    gap: 26px;
    align-items: start;
  }

  .dates {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .dates :deep(input) {
    font-size: 13px;
    padding: 8px;
  }

  summary {
    cursor: pointer;
  }

  .meta span {
    overflow-wrap: anywhere;
    min-width: 0;
  }

  @media (max-width: 890px) {
    .diary,
    .overview {
      grid-template-columns: minmax(0, 1fr);
    }

    aside {
      grid-row: 1;
    }

    .overview .cover {
      height: 180px;
      min-height: 0;
    }
  }

  @media (max-width: 380px) {
    .dates {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 599px) {
    .overview .actions {
      gap: 4px;
    }

    .overview .pa-6 {
      padding: 16px !important;
    }

    .overview .v-btn {
      padding-inline: 9px;
    }
  }
</style>
