<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useEmployeeStore } from '../stores/employees'
  import type { Employee } from '../types'
  import { errorText } from '../utils'

  import EmployeeForm from '../components/EmployeeForm.vue'
  import LoadState from '../components/LoadState.vue'
  import EmptyState from '../components/EmptyState.vue'
  import ConfirmDialog from '../components/ConfirmDialog.vue'
  import SearchInput from '../components/SearchInput.vue'

  const store = useEmployeeStore()
  const query = ref('')
  const dialog = ref(false)
  const confirm = ref(false)
  const selected = ref<Employee>()
  const error = ref('')
  const busy = ref(false)
  const filtered = computed(() =>
    store.employees.filter((e) =>
      [e.firstName, e.lastName, e.position]
        .join(' ')
        .toLowerCase()
        .includes(query.value.toLowerCase().trim()),
    ),
  )

  function edit(employee?: Employee) {
    selected.value = employee
    error.value = ''
    dialog.value = true
  }

  async function save(employee: Employee) {
    busy.value = true
    error.value = ''

    try {
      await store.save(employee)
      dialog.value = false
      await store.load()
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
      confirm.value = false
    }
  }

  function toggle(employee: Employee) {
    if (employee.isActive) {
      selected.value = employee
      confirm.value = true
    } else save({ ...employee, isActive: true })
  }
</script>

<template>
  <div class="page wrap">
    <div class="title-row">
      <h1>Zamestnanci</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="edit()">Nový zamestnanec</v-btn>
    </div>

    <LoadState :load="store.load">
      <SearchInput v-model="query" label="Vyhľadať meno alebo pozíciu" />

      <v-alert v-if="error && !dialog" type="error" class="mt-4">{{ error }}</v-alert>

      <div v-if="filtered.length" class="panel mt-5 py-0">
        <div v-for="e in filtered" :key="e.id" class="employee">
          <div>
            <strong>{{ e.firstName }} {{ e.lastName }}</strong>
            <div class="muted">{{ e.position }}</div>
          </div>

          <v-chip :color="e.isActive ? 'success' : 'secondary'" size="small">
            {{ e.isActive ? 'Aktívny' : 'Neaktívny' }}
          </v-chip>

          <div class="actions">
            <v-btn
              variant="text"
              color="primary"
              prepend-icon="mdi-pencil-outline"
              size="small"
              @click="edit(e)"
            >
              Upraviť
            </v-btn>

            <v-btn variant="tonal" size="small" :disabled="busy" @click="toggle(e)">
              {{ e.isActive ? 'Deaktivovať' : 'Aktivovať' }}
            </v-btn>
          </div>
        </div>
      </div>

      <EmptyState
        v-else
        class="mt-5"
        icon="mdi-account-group-outline"
        :title="query ? 'Žiadne výsledky' : 'Zoznam je prázdny'"
      />

    </LoadState>

    <v-dialog v-model="dialog" max-width="480" :persistent="busy">
      <EmployeeForm
        v-if="dialog"
        :employee="selected"
        :busy="busy"
        :error="error"
        @save="save"
        @cancel="dialog = false"
      />
    </v-dialog>

    <ConfirmDialog
      v-if="selected"
      v-model="confirm"
      title="Deaktivovať zamestnanca?"
      button="Deaktivovať"
      :busy="busy"
      @confirm="save({ ...selected, isActive: false })"
    >
      {{ selected.firstName }} {{ selected.lastName }} zostane v historických záznamoch.
    </ConfirmDialog>
  </div>
</template>

<style scoped>
  .employee {
    display: grid;
    align-items: center;
    grid-template-columns: 1fr 160px auto;
    gap: 12px;
    padding: 18px 0;
    overflow-wrap: anywhere;
  }

  .employee + .employee {
    border-top: 1px solid #e1e6ef;
  }

  .employee .v-chip {
    justify-self: start;
  }
  
  @media (max-width: 700px) {
    .employee {
      grid-template-columns: 1fr auto;
    }
    .actions {
      grid-column: 1/-1;
      gap: 4px;
    }
  }
</style>
