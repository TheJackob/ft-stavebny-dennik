<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import PrivateImage from './PrivateImage.vue'

  const props = defineProps<{ existing: string[]; limit: number }>()
  const files = defineModel<File[]>('files', { required: true })
  const removed = defineModel<string[]>('removed', { required: true })
  const remaining = computed(() => props.existing.filter((name) => !removed.value.includes(name)))
  const previews = ref<string[]>([])
  const error = ref('')

  watch(files, (list, _previous, onCleanup) => {
    const urls = list.map((file) => URL.createObjectURL(file))
    previews.value = urls
    onCleanup(() => urls.forEach((url) => URL.revokeObjectURL(url)))
  })

  function choose(event: Event) {
    const input = event.target as HTMLInputElement
    const selected = Array.from(input.files ?? [])
    input.value = ''
    if (!selected.length) return
    error.value = ''

    if (
      selected.some(
        (file) =>
          !['image/jpeg', 'image/webp', 'image/png'].includes(file.type) || file.size > 5242880,
      )
    ) {
      error.value = 'Vyberte obrázky JPEG, PNG alebo WebP do 5 MB.'
      return
    }

    if (props.limit === 1) {
      removed.value = [...props.existing]
      files.value = selected
    } else if (remaining.value.length + files.value.length + selected.length > props.limit) {
      error.value = 'Povolených je najviac 8 fotografií.'
    } else files.value = [...files.value, ...selected]
  }

  function discard(index: number) {
    files.value = files.value.filter((_file, i) => i !== index)
    if (props.limit === 1) removed.value = []
    error.value = ''
  }
</script>

<template>
  <div class="photos">
    <h3>{{ limit === 1 ? 'Titulný obrázok' : 'Fotografie' }}</h3>
    <p class="muted my-2">JPEG, PNG alebo WebP do 5 MB a 25 Mpx • max. {{ limit }}</p>
    <div class="actions">
      <div v-for="name in remaining" :key="name" class="thumb">
        <PrivateImage :name="name" alt="Uložená fotografia" />
        <button type="button" aria-label="Odstrániť obrázok" @click="removed = [...removed, name]">
          <v-icon icon="mdi-close" />
        </button>
      </div>

      <div v-for="(url, i) in previews" :key="url" class="thumb">
        <img :src="url" alt="Náhľad" />
        <button type="button" aria-label="Zrušiť výber obrázka" @click="discard(i)">
          <v-icon icon="mdi-close" />
        </button>
      </div>

      <label>
        <v-icon icon="mdi-image-plus-outline" />
        {{ limit === 1 ? 'Vybrať obrázok' : 'Pridať fotografie' }}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          :multiple="limit > 1"
          @change="choose"
        />
      </label>
    </div>
    <v-alert v-if="error" type="error" class="mt-2">{{ error }}</v-alert>
  </div>
</template>

<style scoped>
  .thumb,
  label {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    height: 96px;
    width: 125px;
    border-radius: 10px;
    grid-template: 100% / 100%;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  button {
    position: absolute;
    right: 5px;
    top: 5px;
    background: white;
    border-radius: 50%;
    width: 26px;
    height: 26px;
    font-size: 12px;
  }

  label {
    border: 1px dashed #7e9bc5;
    color: #215cc9;
    font-size: 14px;
    width: 165px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
  }

  label:focus-within {
    outline: 2px solid currentColor;
  }
  
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    cursor: pointer;
  }
</style>
