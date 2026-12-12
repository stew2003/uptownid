<script setup lang="ts">
import type { GalleryEntry } from '~~/shared/types'
import { NuxtLink } from '#components'

useHead({ title: 'Gallery' })

const asset = useAssetUrl()
const { data: first } = await useFetch('/api/gallery', { default: () => ({ entries: [] as GalleryEntry[], nextCursor: null as number | null }) })

const entries = ref<GalleryEntry[]>([...first.value.entries])
const cursor = ref(first.value.nextCursor)
const loading = ref(false)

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

// Infinite scroll, like the original: load the next page when the bottom comes into view
const end = useTemplateRef<HTMLElement>('end')
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(([e]) => { if (e?.isIntersecting) loadMore() }, { rootMargin: '400px' })
  if (end.value) observer.observe(end.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="mx-auto w-[95%]">
    <p v-if="!entries.length" class="py-16 text-center font-display text-2xl text-soft">
      nothing here yet. <NuxtLink to="/" class="underline hover:text-body">be the first.</NuxtLink>
    </p>
    <ul class="flex flex-wrap">
      <li v-for="e in entries" :key="e.id" class="tile w-1/2 sm:w-1/3">
        <component
          :is="e.design ? NuxtLink : 'div'"
          :to="e.design ? { path: '/', query: { shoe: e.shoeId, d: e.design }, hash: '#lab' } : undefined"
          :title="e.design ? 'Open in the lab and make it your own' : undefined"
          class="group relative block overflow-hidden shadow-[0_2px_1px_-1px_rgba(0,0,0,.2),0_1px_1px_0_rgba(0,0,0,.14),0_1px_3px_0_rgba(0,0,0,.12)]"
        >
          <img :src="asset(e.imagePath)" :alt="e.designName ?? 'A custom design'" loading="lazy" class="block aspect-[8/5] w-full bg-canvas object-cover transition-transform duration-300 group-hover:scale-[1.02]">
          <div class="tags">
            <span v-if="e.designName">"{{ e.designName }}"</span><br>
            <span>By {{ e.creatorName || 'Anonymous' }}</span>
          </div>
          <span v-if="e.design" class="remix font-display">edit in lab →</span>
        </component>
      </li>
    </ul>
    <div ref="end" class="h-px" />
  </div>
</template>

<style scoped>
.tile { padding: 0 1px 2px; }
.tags {
  position: absolute;
  bottom: 0;
  left: 0;
  padding: 0 0 7px 10px;
  font-size: 2.5vw;
  line-height: 1.3;
  color: var(--color-soft);
}
/* appears on hover, in the corner opposite the caption */
.remix {
  position: absolute;
  right: 0;
  bottom: 0;
  padding: 0 10px 7px 0;
  font-size: 1.5vw;
  color: var(--color-body);
  opacity: 0;
  transition: opacity 0.2s;
}
.group:hover .remix, .group:focus-visible .remix { opacity: 1; }
@media (min-width: 1200px) { .remix { font-size: 1vw; } }
@media (hover: none) { .remix { opacity: 1; } }
@media (min-width: 600px) { .tags { font-size: 2vw; } }
@media (min-width: 800px) { .tags { font-size: 1.5vw; } }
@media (min-width: 1200px) {
  .tags { font-size: 1vw; }
  .tile { padding: 0 2px 4px; }
}
</style>
