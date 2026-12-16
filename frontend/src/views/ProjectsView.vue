<script setup lang="ts">
    import { computed, ref } from 'vue'
    import { useProjectStore } from '../stores/projects'
    import { statuses } from '../types'

    import SearchInput from '../components/SearchInput.vue'
    import LoadState from '../components/LoadState.vue'
    import EmptyState from '../components/EmptyState.vue'
    import ProjectCard from '../components/ProjectCard.vue'

    const store = useProjectStore()

    const query = ref('')
    const status = ref('all')
    const sort = ref('Najnovšie')
    const options = [
    { title: 'Všetky stavy', value: 'all' },
    ...Object.entries(statuses).map(([value, title]) => ({ title, value })),
    ]
    const filtered = computed(() => {
        const text = query.value.toLowerCase().trim()
        const list = store.projects.filter(
            (p) =>
            (status.value === 'all' || p.status === status.value) &&
            (p.name + ' ' + p.location).toLowerCase().includes(text),
        )
        if (sort.value === 'Názov A – Z') list.sort((a, b) => a.name.localeCompare(b.name, 'sk'))
        if (sort.value === 'Posledný záznam')
            list.sort((a, b) => (b.lastDate || '').localeCompare(a.lastDate || ''))
        return list
    })
</script>

<template>
  <div class="wrap page">
    <div class="title-row">
      <h1>Projekty</h1>
      <v-btn color="primary" to="/projects/new" prepend-icon="mdi-plus">Nový projekt</v-btn>
    </div>

    <LoadState :load="store.load">
      <div class="tools">
        <SearchInput v-model="query" label="Vyhľadať názov alebo lokalitu" />
        <v-select
          v-model="status"
          :items="options"
          aria-label="Stav projektu"
          prepend-inner-icon="mdi-filter-variant"
        />
        <v-select
          v-model="sort"
          :items="['Najnovšie', 'Názov A – Z', 'Posledný záznam']"
          aria-label="Zoradenie"
          prepend-inner-icon="mdi-sort"
        />
      </div>

      <div v-if="filtered.length" class="cards">
        <ProjectCard v-for="project in filtered" :key="project.id" :project="project" />
      </div>

      <EmptyState v-else-if="store.projects.length" title="Žiadne výsledky" icon="mdi-magnify">
        Zmeňte vyhľadávanie alebo stav projektu.
      </EmptyState>

      <EmptyState v-else title="Zatiaľ nemáte žiadne projekty" icon="mdi-folder-open-outline">
        Prvý projekt vytvoríte tlačidlom Nový projekt.
      </EmptyState>
    </LoadState>
  </div>
</template>

<style scoped>
    .tools,
    .cards {
    display: grid;
    gap: 20px;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .tools {
    grid-template-columns: 1fr 218px 236px;
    gap: 14px;
    margin-bottom: 26px;
    }

    @media (max-width: 1010px) {
        .cards {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    @media (max-width: 830px) {
        .tools {
            grid-template-columns: 1fr 1fr;
        }

        .tools > :first-child {
            grid-column: 1/-1;
        }
    }
    @media (max-width: 630px) {
        .cards,
        .tools {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
