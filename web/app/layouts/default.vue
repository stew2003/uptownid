<script setup lang="ts">
const links = [
  { to: '/design', label: 'Design' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' }
]
const base = useRuntimeConfig().app.baseURL
const { loggedIn } = useUserSession()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="sticky top-0 z-30 border-b border-line/70 bg-canvas/85 backdrop-blur">
      <nav class="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <NuxtLink to="/" class="flex items-center gap-2.5" aria-label="UptownID home">
          <img :src="`${base}logo.png`" alt="" class="h-8 w-auto">
          <span class="font-display text-xl tracking-wide">Uptown ID</span>
        </NuxtLink>
        <ul class="ml-auto flex items-center gap-1 text-sm font-medium">
          <li v-for="link in links" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="rounded-full px-3 py-1.5 text-muted transition-colors hover:text-ink"
              active-class="!text-ink bg-white shadow-sm"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
          <li v-if="loggedIn">
            <NuxtLink to="/admin" class="rounded-full px-3 py-1.5 text-muted hover:text-ink">Admin</NuxtLink>
          </li>
        </ul>
      </nav>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-line/70 py-8 text-center text-xs text-muted">
      <div class="mb-3 flex justify-center gap-1.5" aria-hidden="true">
        <span class="size-2 rounded-full bg-cyan" />
        <span class="size-2 rounded-full bg-magenta" />
        <span class="size-2 rounded-full bg-yellow" />
      </div>
      Uptown ID · a high-school project from 2019, rebuilt in {{ new Date().getFullYear() }}.
      Not affiliated with Nike.
    </footer>
  </div>
</template>
