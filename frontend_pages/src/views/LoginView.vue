<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '../stores/auth'
  import { errorText, required } from '../utils'

  const auth = useAuthStore()
  const router = useRouter()
  const username = ref('')
  const password = ref('')
  const visible = ref(false)
  const busy = ref(false)
  const error = ref('')

  async function submit(event: Promise<{ valid: boolean }>) {
    if (busy.value || !(await event).valid) return
    busy.value = true
    error.value = ''

    try {
      await auth.login(username.value, password.value)
      await router.replace('/projects')
    } catch (e) {
      error.value = errorText(e)
    } finally {
      busy.value = false
    }
  }
</script>

<template>
  <div class="login">

    <section>
      <div class="box">
        <div class="brand"><img src="/logo.svg" alt="" />Stavebný denník</div>

        <h1>Prihlásenie</h1>
        <p>Pre vstup do denníka zadajte svoje údaje.</p>
        <v-form validate-on="submit lazy" @submit.prevent="submit">
          <v-alert v-if="error || auth.expired" type="error" class="mb-5">
            {{ error || 'Platnosť prihlásenia vypršala. Prihláste sa znova.'}}
          </v-alert>

          <label for="username">Používateľské meno</label>
          <v-text-field
            id="username"
            v-model="username"
            prepend-inner-icon="mdi-account-outline"
            autocomplete="username"
            placeholder="Zadajte používateľské meno"
            :rules="[required]"
          />

          <label for="password">Heslo</label>
          <v-text-field
            id="password"
            v-model="password"
            prepend-inner-icon="mdi-lock-outline"
            :type="visible ? 'text' : 'password'"
            autocomplete="current-password"
            placeholder="Zadajte heslo"
            :rules="[required]"
          >
            <template #append-inner>
              <button
                type="button"
                :aria-label="visible ? 'Skryť heslo' : 'Zobraziť heslo'"
                @click="visible = !visible"
              >
                <v-icon :icon="visible ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" />
              </button>
            </template>
          </v-text-field>

          <v-btn
            type="submit"
            color="primary"
            block
            height="52"
            :loading="busy"
            append-icon="mdi-arrow-right"
          >
            Prihlásiť sa
          </v-btn>
        </v-form>
      </div>
    </section>

    <div class="blueprint" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
  .login {
    min-height: 100vh;
    min-height: 100dvh;
    background: white;
    display: grid;
    grid-template-columns: 46% 54%;
  }
  
  section {
    display: grid;
    place-items: center;
    padding: 48px 9%;
  }

  .box {
    width: min(100%, 400px);
  }

  .brand {
    font-size: 24px;
    gap: 12px;
    letter-spacing: -1px;
    margin-bottom: 58px;
  }

  .brand img {
    width: 43px;
  }

  h1 {
    font-size: 36px;
    letter-spacing: -1.45px;
    margin-bottom: 10px;
  }

  p {
    color: #61728b;
    font-size: 15px;
  }

  form {
    margin-top: 32px;
  }

  label {
    display: block;
    color: #203450;
    font-size: 14px;
    font-weight: 590;
    margin: 22px 0 8px;
  }

  button {
    color: #627591;
  }

  :deep(.v-field) {
    --v-input-control-height: 52px;
    padding-inline: 16px;
  }

  :deep(.v-field__input) {
    min-height: 52px;
    padding-inline: 11px;
  }

  :deep(.v-icon) {
    font-size: 22px;
  }

  :deep(.v-field__prepend-inner .v-icon) {
    color: #647893;
    opacity: 1;
  }

  :deep(input::placeholder) {
    opacity: 1;
    color: #64738a;
    font-size: 14px;
  }

  .login .v-btn {
    margin-top: 30px;
    font-size: 16px;
    box-shadow: 0 3px 6px #19387016;
  }

  .blueprint {
    background: #e5effc url('/site.svg') center / cover no-repeat;
  }

  @media (max-width: 1000px) {
    .login {
      grid-template-columns: 52% 48%;
    }
  }

  @media (max-width: 740px) {
    .login {
      display: flex;
      flex-direction: column-reverse;
      justify-content: flex-end;
    }

    .blueprint {
      height: clamp(135px, 26vh, 250px);
      background-position: 50% 45%;
    }

    section {
      padding: 32px 7% 40px;
    }

    .brand {
      font-size: 20px;
      margin-bottom: 26px;
    }

    .brand img {
      width: 35px;
    }

    h1 {
      font-size: 30px;
    }

    form {
      margin-top: 24px;
    }

    p {
      font-size: 14px;
    }
  }
</style>
