<script setup lang="ts">
  import AppHeader from './components/AppHeader.vue';
</script>

<template>
  <v-app>
    <v-main>
      <AppHeader v-if="$route.path !== '/login'" />
      <router-view :key="$route.path"></router-view>
    </v-main>
  </v-app>
</template>
