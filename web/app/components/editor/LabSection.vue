<script setup lang="ts">
import type { ShoeCatalog } from '~~/shared/types'

/** The full-screen lab: nav on a grey wall, the shoe on a white floor. */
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

// Keyed by shoe, so picking one (or switching) fetches its catalog; nothing to fetch until then
const { data: catalog, error } = await useAsyncData(
  () => `catalog-${shoeId.value}`,
  () => (shoeId.value == null ? Promise.resolve(null) : $fetch<ShoeCatalog>(`/api/shoes/${shoeId.value}/catalog`))
)

function pick(id: number) {
  router.replace({ query: { shoe: id }, hash: '#lab' })
}
</script>

<template>
  <section id="lab" class="lab relative h-dvh w-full overflow-hidden">
    <NavBar />
    <h1 class="sr-only">Design your shoe</h1>

    <p v-if="!shoes.length" class="absolute inset-x-0 top-1/2 text-center font-display text-2xl text-soft">
      no shoes yet. check back soon.
    </p>

    <!-- shoe picker (only when there's more than one) -->
    <div v-else-if="shoeId == null" class="absolute top-1/2 left-1/2 w-4/5 -translate-x-1/2 -translate-y-1/2">
      <div class="flex flex-wrap items-center justify-center">
        <button
          v-for="shoe in shoes"
          :key="shoe.id"
          type="button"
          class="relative w-2/3 p-3 sm:w-1/2 md:w-1/3"
          @click="pick(shoe.id)"
        >
          <img :src="asset(shoe.previewPath)" :alt="shoe.name" class="w-full">
          <span class="absolute inset-x-0 -bottom-[1.2vw] font-display text-[6vw] text-soft min-[400px]:text-[5.5vw] sm:text-[4vw] md:text-[3vw]">
            {{ shoe.name }}
          </span>
        </button>
      </div>
    </div>

    <p v-else-if="error" class="absolute inset-x-0 top-1/2 text-center font-display text-2xl text-soft">
      this shoe couldn’t be loaded.
    </p>

    <DesignEditor v-else-if="catalog" :key="catalog.shoe.id" :catalog="catalog" />
  </section>
</template>

<style scoped>
/* The original's backdrop: a grey wall meeting a white floor just below the shoe's centre */
.lab {
  background: linear-gradient(to bottom, var(--color-wall) calc(50% + 43px), white calc(50% + 43px));
}
</style>
