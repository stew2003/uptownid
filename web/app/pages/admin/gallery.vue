<script setup lang="ts">
import type { GalleryEntry } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Gallery' })

const asset = useAssetUrl()
const { run } = useAdmin()
const { data: entries, refresh } = await useFetch<GalleryEntry[]>('/api/admin/gallery', { default: () => [] })

async function remove(entry: GalleryEntry) {
  if (!confirm(`Delete “${entry.designName || 'Untitled'}”?`)) return
  if (await run(() => $fetch(`/api/admin/gallery/${entry.id}`, { method: 'DELETE' }), 'Deleted')) await refresh()
}
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
</script>

<template>
  <div class="max-w-5xl">
    <h1 class="mb-2 text-3xl">Gallery</h1>
    <p class="mb-8 text-sm text-muted">Submissions are public as soon as they’re saved. Emails are only visible here.</p>

    <p v-if="!entries.length" class="card p-8 text-center text-muted">No submissions yet.</p>
    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="e in entries" :key="e.id" class="card overflow-hidden">
        <img :src="asset(e.imagePath)" alt="" loading="lazy" class="aspect-[8/5] w-full bg-canvas object-cover">
        <div class="space-y-0.5 p-4 text-sm">
          <p class="font-medium">{{ e.designName || 'Untitled' }}</p>
          <p class="text-muted">{{ e.creatorName || 'Anonymous' }}<template v-if="e.creatorEmail"> · {{ e.creatorEmail }}</template></p>
          <p class="text-xs text-muted">{{ dateFormat.format(new Date(e.createdAt)) }}</p>
          <button type="button" class="btn-danger mt-3 w-full py-1.5" @click="remove(e)">Delete</button>
        </div>
      </li>
    </ul>
  </div>
</template>
