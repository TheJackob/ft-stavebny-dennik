<script setup lang="ts">
  import type { ProjectSummary } from '../types'
  import { displayDate } from '../utils'

  import StatusBadge from './StatusBadge.vue'
  import ProjectCover from './ProjectCover.vue'

  defineProps<{ project: ProjectSummary }>()
</script>

<template>
  <v-card class="panel link pa-0" :to="'/projects/' + project.id">
    <ProjectCover :id="project.id" :name="project.name" :image-url="project.imageUrl" />
    <div class="pa-5">
      <StatusBadge :status="project.status" />
      <h3 class="mt-3 mb-2">{{ project.name }}</h3>
      <p class="meta">
        <span><v-icon icon="mdi-map-marker-outline" />{{ project.location }}</span>
      </p>
      <v-divider class="my-4" />
      <div class="meta justify-space-between">
        <span>
          <v-icon icon="mdi-book-open-page-variant-outline" />Záznamy 
          ({{ project.entryCount }})
        </span>

        <span title="Posledný záznam">
          <v-icon icon="mdi-calendar-blank-outline" />
          {{ project.lastDate ? displayDate(project.lastDate) : 'Bez záznamu' }}
        </span>
      </div>
    </div>
  </v-card>
</template>
