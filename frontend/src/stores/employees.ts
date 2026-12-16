import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../api'
import type { Employee } from '../types'

export const useEmployeeStore = defineStore('employees', () => {
  const employees = ref<Employee[]>([])
  const active = computed(() => employees.value.filter((e) => e.isActive))

  async function load() {
    const rows: Employee[] = await api('/employees')
    employees.value = rows.map((e) => ({ ...e, isActive: Boolean(e.isActive) }))
  }

  async function save(employee: Employee) {
    if (employee.id) await api('/employees/' + employee.id, 'PUT', employee)
    else await api('/employees', 'POST', employee)
  }
  
  return { employees, active, load, save }
})
