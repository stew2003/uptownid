<script setup lang="ts">
const links = [
  { to: '/admin/shoes', label: 'Shoes' },
  { to: '/admin/materials', label: 'Materials' },
  { to: '/admin/shop', label: 'Shop' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/admins', label: 'Admins' }
]
const base = useRuntimeConfig().app.baseURL
const { user, clear } = useUserSession()

async function signOut() {
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <div class="flex min-h-dvh flex-col md:flex-row">
    <aside class="flex shrink-0 flex-col gap-1 border-b border-line bg-white p-4 md:sticky md:top-0 md:h-dvh md:w-56 md:border-r md:border-b-0">
      <NuxtLink to="/" class="mb-4 flex items-center gap-2 px-2">
        <img :src="`${base}logo.png`" alt="" class="h-7">
        <span class="font-display text-lg">Admin</span>
      </NuxtLink>
      <nav class="flex gap-1 overflow-x-auto md:flex-col">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted hover:bg-canvas hover:text-ink"
          active-class="!bg-canvas !text-ink"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
      <div class="mt-auto hidden border-t border-line pt-4 text-xs md:block">
        <p class="truncate px-2 text-muted">{{ user?.email }}</p>
        <div class="mt-2 flex gap-3 px-2">
          <NuxtLink to="/" class="underline">View site</NuxtLink>
          <button type="button" class="underline" @click="signOut">Sign out</button>
        </div>
      </div>
    </aside>
    <main class="min-w-0 flex-1 p-4 sm:p-8">
      <slot />
    </main>
  </div>
</template>
