<script setup lang="ts">
// The original nav: centered logo over three big lowercase links.
const base = useRuntimeConfig().app.baseURL
const route = useRoute()
const links = [
  { to: '/gallery', label: 'gallery', wide: true },
  { to: '/', label: 'lab', wide: false },
  { to: '/about', label: 'info', wide: true }
]
const isActive = (to: string) => route.path === to
</script>

<template>
  <nav class="relative z-10 w-full font-display">
    <NuxtLink to="/" class="mx-auto block w-10 pt-5 min-[400px]:w-[60px] sm:w-[70px]" aria-label="UptownID home">
      <img :src="`${base}logo.png`" alt="UptownID" class="w-full">
    </NuxtLink>
    <ul class="mx-auto flex max-w-[66%] justify-center text-[20px] leading-tight min-[400px]:text-[30px] sm:text-[50px] max-md:max-w-full">
      <li v-for="link in links" :key="link.to" class="py-3 text-center" :class="link.wide ? 'basis-1/3' : 'basis-1/6'">
        <NuxtLink
          :to="link.to"
          class="transition-colors hover:text-body"
          :class="isActive(link.to) ? 'text-body' : 'text-soft'"
        >{{ link.label }}</NuxtLink>
      </li>
    </ul>
  </nav>
</template>
