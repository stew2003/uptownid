<script setup lang="ts">
import type { GalleryEntry } from '~~/shared/types'

useHead({ title: 'Gallery' })

const asset = useAssetUrl()
const { data: first } = await useFetch('/api/gallery', { default: () => ({ entries: [] as GalleryEntry[], nextCursor: null as number | null }) })

const entries = ref<GalleryEntry[]>([...first.value.entries])
const cursor = ref(first.value.nextCursor)
const loading = ref(false)
const open = ref<GalleryEntry | null>(null)

async function loadMore() {
  if (!cursor.value || loading.value) return
  loading.value = true
  try {
    const page = await $fetch('/api/gallery', { query: { before: cursor.value } })
    entries.value.push(...page.entries)
    cursor.value = page.nextCursor
  } finally {
    loading.value = false
  }
}

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-4xl">Gallery</h1>
        <p class="mt-1 text-muted">Designs from the community.</p>
      </div>
      <NuxtLink to="/design" class="btn-primary">Make your own</NuxtLink>
    </div>

    <p v-if="!entries.length" class="card p-10 text-center text-muted">
      Nothing here yet. <NuxtLink to="/design" class="underline">Be the first.</NuxtLink>
    </p>

    <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="e in entries" :key="e.id">
        <button type="button" class="card group block w-full overflow-hidden text-left" @click="open = e">
          <img
            :src="asset(e.imagePath)"
            :alt="e.designName ?? 'A custom design'"
            loading="lazy"
            class="aspect-[8/5] w-full bg-canvas object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          >
          <div class="border-t border-line px-4 py-3">
            <p class="truncate font-medium">{{ e.designName || 'Untitled' }}</p>
            <p class="truncate text-xs text-muted">
              by {{ e.creatorName || 'Anonymous' }} · {{ dateFormat.format(new Date(e.createdAt)) }}
            </p>
          </div>
        </button>
      </li>
    </ul>

    <div v-if="cursor" class="mt-8 text-center">
      <button type="button" class="btn-ghost" :disabled="loading" @click="loadMore">{{ loading ? 'Loading…' : 'Load more' }}</button>
    </div>

    <AppDialog :open="!!open" :title="open?.designName || 'Untitled'" wide @update:open="(v) => !v && (open = null)">
      <template v-if="open">
        <img :src="asset(open.imagePath)" :alt="open.designName ?? 'A custom design'" class="w-full rounded-xl bg-canvas">
        <p class="mt-3 text-sm text-muted">by {{ open.creatorName || 'Anonymous' }}</p>
      </template>
    </AppDialog>
  </div>
</template>
