<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
useHead({
  link: [{ rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
  titleTemplate: (title) => (title && title !== 'UptownID' ? `${title} · UptownID` : 'UptownID')
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastHost />
</template>
