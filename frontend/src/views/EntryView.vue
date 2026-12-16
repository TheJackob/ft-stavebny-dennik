<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useDiaryStore } from '../stores/diary'
  import { useEmployeeStore } from '../stores/employees'
  import { weather } from '../types'
  import { displayDate, errorText } from '../utils'

  import LoadState from '../components/LoadState.vue'
  import ConfirmDialog from '../components/ConfirmDialog.vue'
  import PrivateImage from '../components/PrivateImage.vue'

  const diary = useDiaryStore()
  const employees = useEmployeeStore()
  const { entry } = storeToRefs(diary)
  const router = useRouter()
  const route = useRoute()
  const id = String(route.params.id)
  const entryId = String(route.params.entryId)
  const confirm = ref(false)
  const busy = ref(false)
  const error = ref('')
  const selected = ref('')
  const team = computed(() =>
    employees.employees.filter((e) => entry.value?.employeeIds.includes(e.id)),
  )

  function load() {
    return Promise.all([employees.load(), diary.open(id, entryId)])
  }

  async function remove() {
    busy.value = true

    try {
      await diary.remove(id, Number(entryId))
      await router.replace('/projects/' + id)
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
      confirm.value = false
    }
  }
</script>

<template>
  <div class="page wrap form-page">
    <RouterLink class="back" :to="'/projects/' + id"
      ><v-icon icon="mdi-arrow-left" />Späť na projekt</RouterLink
    >

    <LoadState :load="load">
      <article v-if="entry" class="panel stack">
        <div class="title-row mb-0">
          <h1>{{ displayDate(entry.date) }}</h1>
          <div class="actions">
            <v-btn color="primary" prepend-icon="mdi-pencil-outline" :to="route.path + '/edit'">Upraviť</v-btn>
            <v-btn color="error" variant="text" @click="confirm = true">Odstrániť</v-btn>
          </div>
        </div>

        <v-alert v-if="error" type="error">{{ error }}</v-alert>

        <div class="meta">
          <span>
            <v-icon icon="mdi-thermometer" />
            {{ weather[entry.weather] }} · {{ entry.temperature.toLocaleString('sk') }} °C
          </span>
          <span>
            <v-icon icon="mdi-clock-outline" />{{ entry.workStart }} – {{ entry.workEnd }}
          </span>
        </div>

        <v-divider />

        <h3>Prítomní zamestnanci ({{ team.length }})</h3>
        <div>
          <p v-for="e in team" :key="e.id" class="copy">
            {{ e.firstName }} {{ e.lastName }} · {{ e.position }}
          </p>
        </div>

        <h3>Vykonané práce</h3>
        <p class="copy">{{ entry.description }}</p>

        <h3>Fotografie ({{ entry.images.length }})</h3>
        <div v-if="entry.images.length" class="gallery">
          <button v-for="(image, i) in entry.images" :key="image" @click="selected = image">
            <PrivateImage :name="image" :alt="'Fotografia ' + (i + 1)" />
          </button>
        </div>

        <p v-else class="muted">K záznamu neboli pridané fotografie.</p>
      </article>

      <v-dialog :model-value="!!selected" max-width="950" @update:model-value="selected = ''">
        <v-card v-if="selected" class="pa-3">
          <v-btn
            class="align-self-end"
            icon="mdi-close"
            variant="text"
            aria-label="Zavrieť"
            @click="selected = ''"
          />
          <PrivateImage class="full" :name="selected" alt="Zväčšená fotografia" />
        </v-card>
      </v-dialog>

      <ConfirmDialog
        v-model="confirm"
        title="Odstrániť záznam?"
        button="Odstrániť"
        :busy="busy"
        @confirm="remove"
      >
        Záznam aj jeho fotografie sa natrvalo odstránia.
      </ConfirmDialog>
    </LoadState>
  </div>
</template>

<style scoped>
  .gallery {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
  }

  .gallery button {
    height: 140px;
    border-radius: 10px;
    overflow: hidden;
  }
  
  img.full {
    max-height: 75vh;
    object-fit: contain;
  }
</style>
