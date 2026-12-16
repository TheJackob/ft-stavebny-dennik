import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../api'

export const useAuthStore = defineStore('auth', () => {
  const username = ref('')
  const authenticated = computed(() => !!username.value)
  const expired = ref(false)

  async function login(name: string, password: string) {
    const data = await api('/auth/login', 'POST', { username: name, password })
    sessionStorage.setItem('token', data.token)
    username.value = data.username
    expired.value = false
  }

  async function restore() {
    if (!sessionStorage.getItem('token')) return
    const user = await api('/auth/me')
    username.value = user.username
  }

  function logout(timeout = false) {
    sessionStorage.removeItem('token')
    username.value = ''
    expired.value = timeout
  }
  
  return { username, authenticated, expired, login, restore, logout }
})
