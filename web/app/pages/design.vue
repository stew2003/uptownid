<script setup lang="ts">
import type { ShoeCatalog } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

useHead({ title: 'Design' })

const route = useRoute()
const router = useRouter()
const asset = useAssetUrl()

const { data: shoes } = await useFetch('/api/shoes', { default: () => [] })

// With one shoe there's nothing to pick; with several, ?shoe= chooses
const shoeId = computed(() => {
  const fromQuery = Number(route.query.shoe)
  if (shoes.value.some((s) => s.id === fromQuery)) return fromQuery
  return shoes.value.length === 1 ? shoes.value[0]!.id : null
})

const { data: catalog, error } = await useFetch<ShoeCatalog>(() => `/api/shoes/${shoeId.value}/catalog`, {
  immediate: shoeId.value != null,
  watch: [shoeId]
})

// A shared link shows its design as the preview image
const origin = useRuntimeConfig().public.siteUrl || useRequestURL().origin
const ogImage = computed(() =>
  catalog.value && route.query.d ? origin + designImageUrl(catalog.value.shoe.id, String(route.query.d)) : undefined
)
useSeoMeta({ ogTitle: 'My UptownID design', ogImage })
</script>

<template>
  <section class="px-4 py-8 sm:px-6">
    <h1 class="sr-only">Design your shoe</h1>

    <div v-if="!shoes.length" class="py-24 text-center text-muted">No shoes are available yet. Check back soon.</div>

    <div v-else-if="shoeId == null" class="mx-auto max-w-4xl">
      <h2 class="mb-6 text-center text-3xl">Pick your base</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <button
          v-for="shoe in shoes"
          :key="shoe.id"
          type="button"
          class="card overflow-hidden text-left transition-shadow hover:shadow-lg"
          @click="router.replace({ query: { shoe: shoe.id } })"
        >
          <img :src="asset(shoe.previewPath)" :alt="shoe.name" class="aspect-[7/5] w-full bg-canvas object-contain">
          <div class="flex items-baseline justify-between p-4">
            <span class="font-display text-xl">{{ shoe.name }}</span>
            <span class="text-sm text-muted">from {{ formatPrice(shoe.basePrice) }}</span>
          </div>
        </button>
      </div>
    </div>

    <div v-else-if="error" class="py-24 text-center text-muted">This shoe couldn’t be loaded.</div>

    <template v-else-if="catalog">
      <div v-if="shoes.length > 1" class="mb-2 text-center">
        <button type="button" class="text-sm text-muted underline-offset-4 hover:underline" @click="router.replace({ query: {} })">
          ← Choose a different shoe
        </button>
      </div>
      <DesignEditor :key="catalog.shoe.id" :catalog="catalog" />
    </template>
  </section>
</template>
