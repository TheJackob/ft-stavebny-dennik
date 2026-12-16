import { createApp } from 'vue'
import { createPinia } from 'pinia'

import { createVuetify } from 'vuetify';
import { sk } from 'vuetify/locale';
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles';
import './style.css';

import App from './App.vue'
import { router } from './router'

const vuetify = createVuetify({
    locale: { locale: 'sk', messages: {sk} },
    theme: {
        defaultTheme: 'light',
        themes: {
            light: {
                colors: {
                    primary: '#215cc9',
                    background: '#f5f7fb',
                    'on-surface': '#162741',
                    error: '#b32636',
                }
            }
        }
    },
    defaults: {
        VBtn: { variant: 'flat', rounded: 'lg', height:44 },
        VCard: { elevation: 0, rounded: 'xl' },
        VTextField: {
            variant: 'outlined',
            density: 'comfortable',
            color: 'primary',
            hideDetails: 'auto'
        },
        VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary', hideDetails: 'auto' },
        VAutocomplete: {
            variant: 'outlined',
            density: 'comfortable',
            color: 'primary',
            hideDetails: 'auto'
        },
        VTextarea: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
        VAlert: { variant: 'tonal', density: 'comfortable' }
    }
})

const app = createApp(App)

app.use(createPinia()).use(vuetify)

app.use(router)

app.mount('#app')
