import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'
import LoginView from './views/LoginView.vue'

const projectForm = () => import('./views/ProjectFormView.vue')
const entryForm = () => import('./views/EntryFormView.vue')

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', redirect: '/projects' },
    { path: '/login', component: LoginView },
    { path: '/projects', component: () => import('./views/ProjectsView.vue') },
    { path: '/projects/new', component: projectForm },
    { path: '/projects/:id([0-9]+)', component: () => import('./views/ProjectView.vue') },
    { path: '/projects/:id([0-9]+)/edit', component: projectForm },
    { path: '/projects/:id([0-9]+)/entries/new', component: entryForm },
    {
      path: '/projects/:id([0-9]+)/entries/:entryId([0-9]+)',
      component: () => import('./views/EntryView.vue'),
    },
    { path: '/projects/:id([0-9]+)/entries/:entryId([0-9]+)/edit', component: entryForm },
    { path: '/employees', component: () => import('./views/EmployeesView.vue') },
    { path: '/:pathMatch(.*)*', component: () => import('./views/NotFound.vue') },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!auth.authenticated && to.path !== '/login') return '/login'
  if (auth.authenticated && to.path === '/login') return '/projects'
})
