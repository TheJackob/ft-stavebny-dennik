<script setup lang="ts">
  import { weather, type EntrySummary } from '../types'
  import { displayDate } from '../utils'

  defineProps<{ entry: EntrySummary; projectId: string }>()
  const icons = {
    sunny: 'sunny',
    partlyCloudy: 'partly-cloudy',
    cloudy: 'cloudy',
    overcast: 'cloudy',
    rain: 'rainy',
    snow: 'snowy',
    fog: 'fog',
    storm: 'lightning',
  }
</script>

<template>
  <v-card class="panel link" :to="'/projects/' + projectId + '/entries/' + entry.id">
    <div class="actions justify-space-between">
      <h3>{{ displayDate(entry.date) }}</h3>
      <span class="meta">
        <v-icon :icon="'mdi-weather-' + icons[entry.weather]" />
        {{ weather[entry.weather] }} · {{ entry.temperature.toLocaleString('sk') }} °C
      </span>
    </div>

    <p class="copy my-3">{{ entry.description }}</p>

    <div class="meta">
      <span><v-icon icon="mdi-clock-outline" />{{ entry.workStart }} – {{ entry.workEnd }}</span>
      <span><v-icon icon="mdi-account-group-outline" />Prítomní ({{ entry.employeeCount }})</span>
      <span v-if="entry.imageCount">
        <v-icon icon="mdi-camera-outline" />{{ entry.imageCount }}
      </span>
      <v-icon class="ml-auto" icon="mdi-chevron-right" />
    </div>
  </v-card>
</template>

<style scoped>
  .copy {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
