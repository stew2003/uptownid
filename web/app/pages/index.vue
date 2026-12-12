<script setup lang="ts">
useHead({ title: 'Design your own AF1s' })

const base = useRuntimeConfig().app.baseURL
const asset = useAssetUrl()

// a few recent designs as social proof
const { data: recent } = await useFetch('/api/gallery', { query: { limit: 4 }, default: () => ({ entries: [], nextCursor: null }) })

const features = [
  { title: 'Easy interface', body: 'Click a part, pick a material. That’s it.' },
  { title: 'Endless combinations', body: 'Mix solids, exotics and designer prints on every panel.' },
  { title: 'Share anything', body: 'Every design gets its own link, image and spot in the gallery.' }
]
</script>

<template>
  <div>
    <section class="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-16">
      <div>
        <div class="mb-6 flex gap-2" aria-hidden="true">
          <span class="size-4 rounded-full bg-cyan" />
          <span class="size-4 rounded-full bg-magenta" />
          <span class="size-4 rounded-full bg-yellow" />
        </div>
        <h1 class="text-5xl leading-[0.95] sm:text-7xl">Talk with<br>your feet.</h1>
        <p class="mt-5 max-w-md text-lg text-muted">
          Design a one-of-one pair of Air Force 1s, panel by panel, in solids, exotics and designer prints.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <NuxtLink to="/design" class="btn-primary px-7 py-3 text-base">Start designing</NuxtLink>
          <NuxtLink to="/gallery" class="btn-ghost px-7 py-3 text-base">Browse the gallery</NuxtLink>
        </div>
      </div>
      <NuxtLink to="/design" class="block overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5">
        <video
          :src="`${base}uptownlanding.mp4`"
          autoplay
          loop
          muted
          playsinline
          class="h-auto w-full"
          aria-label="A custom Air Force 1 being designed"
        />
      </NuxtLink>
    </section>

    <section class="border-y border-line/70 bg-white">
      <ul class="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
        <li v-for="f in features" :key="f.title">
          <h2 class="text-xl">{{ f.title }}</h2>
          <p class="mt-1 text-sm text-muted">{{ f.body }}</p>
        </li>
      </ul>
    </section>

    <section v-if="recent.entries.length" class="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div class="mb-6 flex items-baseline justify-between">
        <h2 class="text-3xl">Fresh from the gallery</h2>
        <NuxtLink to="/gallery" class="text-sm font-medium text-muted hover:text-ink">See all →</NuxtLink>
      </div>
      <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <NuxtLink v-for="e in recent.entries" :key="e.id" to="/gallery" class="card overflow-hidden">
          <img :src="asset(e.imagePath)" :alt="e.designName ?? 'A custom design'" class="aspect-[8/5] w-full object-cover" loading="lazy">
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
