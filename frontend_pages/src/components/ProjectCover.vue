<script setup lang="ts">
  import PrivateImage from './PrivateImage.vue'
  defineProps<{ name: string; imageUrl: string | null; id: number }>()
</script>

<template>
  <div class="cover">
    <PrivateImage v-if="imageUrl" :name="imageUrl" :alt="name" />
    <div v-else :class="'drawing tone' + (id % 4)"></div>
  </div>
</template>

<style scoped>
  .cover {
    height: 188px;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: #e8f0fa;
    grid-template: 100% / 100%;
  }

  .drawing {
    width: 100%;
    height: 100%;
    background: url('/site.svg') 50% 30% / cover;
  }

  .tone1 {
    background-position: 50% 67%;
  }

  .tone2 {
    background-image: url('/plan.svg');
  }

  .tone3 {
    background-image: url('/elevation.svg');
  }
</style>
