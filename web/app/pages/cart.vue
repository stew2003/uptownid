<script setup lang="ts">
import type { ShopItem } from '~~/shared/types'
import { decodeDesign } from '~~/shared/design'
import { SHIPPING, formatPrice, type Quote } from '~~/shared/pricing'

useHead({ title: 'Order Summary' })

const route = useRoute()
const asset = useAssetUrl()

// Either a custom design (?shoe=&d=) or a shop item (?item=)
const shopItemId = Number(route.query.item) || null
const shoeId = Number(route.query.shoe) || null
const variantIds = decodeDesign(route.query.d)

const { data: shopItems } = await useFetch<ShopItem[]>('/api/shop', { immediate: !!shopItemId, default: () => [] })
const shopItem = computed(() => shopItems.value.find((i) => i.id === shopItemId) ?? null)

// a design with only defaults has no ?d=, so fall back to the shoe's defaults
const { data: catalog } = await useFetch(() => `/api/shoes/${shoeId}/catalog`, { immediate: !!shoeId && !variantIds.length })
const designIds = computed(() =>
  variantIds.length ? variantIds : (catalog.value?.parts.map((p) => p.defaultVariantId).filter((id): id is number => id != null) ?? [])
)

const options = reactive({ localPickup: false, supplyingShoes: false })
const size = ref('')
const SIZES = [
  'M 3.5 / W 5', 'M 4 / W 5.5', 'M 4.5 / W 6', 'M 5 / W 6.5', 'M 5.5 / W 7', 'M 6 / W 7.5', 'M 6.5 / W 8',
  'M 7 / W 8.5', 'M 7.5 / W 9', 'M 8 / W 9.5', 'M 8.5 / W 10', 'M 9 / W 10.5', 'M 9.5 / W 11', 'M 10 / W 11.5',
  'M 10.5 / W 12', 'M 11 / W 12.5', 'M 11.5 / W 13', 'M 12 / W 13.5', 'M 12.5 / W 14', 'M 13 / W 14.5',
  'M 14 / W 15.5', 'M 15 / W 16.5', 'M 16 / W 17.5', 'M 17 / W 18.5', 'M 18 / W 19.5'
]

const quoteBody = computed(() =>
  shopItemId
    ? { shopItemId, ...options }
    : { shoeId, variantIds: designIds.value, ...options }
)
const { data: quote, error } = await useFetch<Quote>('/api/quote', {
  method: 'POST',
  body: quoteBody,
  watch: [quoteBody],
  immediate: !!shopItemId || (!!shoeId && designIds.value.length > 0)
})

const preview = computed(() => {
  if (shopItem.value) return asset(shopItem.value.imagePath)
  if (shoeId && designIds.value.length) return designImageUrl(shoeId, route.query.d ? String(route.query.d) : designIds.value.map((id) => id.toString(36)).join('.'))
  return ''
})
const backLink = computed(() => (shopItemId ? '/shop' : { path: '/', query: { shoe: shoeId, d: route.query.d }, hash: '#lab' }))
</script>

<template>
  <!-- The original order summary, minus the payment step -->
  <div class="mx-auto w-full px-3 pb-12 md:w-5/6 lg:w-2/3">
    <h1 class="py-3 text-center text-5xl font-bold text-black">Order Summary</h1>
    <hr class="divider mx-auto mt-3 w-4/5">

    <p v-if="error || (!shopItemId && !shoeId)" class="py-12 text-center font-display text-2xl text-soft">
      there’s nothing here yet. <NuxtLink to="/" class="underline hover:text-body">design a pair</NuxtLink> first.
    </p>

    <template v-else>
      <div class="flex flex-col-reverse items-center gap-4 py-5 sm:flex-row sm:justify-end">
        <div class="text-center font-display text-2xl text-body sm:mr-5 sm:text-right">
          <template v-if="quote">
            <p>subtotal: {{ formatPrice(quote.subtotal) }}</p>
            <p :class="{ 'line-through': options.localPickup }" title="This is a truly custom product, so it takes time for our artists to bring your designs to life.">
              shipping (2 - 6 weeks): {{ formatPrice(SHIPPING) }}
            </p>
            <p class="mt-2 text-6xl text-black sm:text-5xl md:text-6xl">total: {{ formatPrice(quote.total) }}</p>
          </template>
          <div class="mt-3 flex justify-center gap-5 font-sans text-base text-black/70 sm:justify-end">
            <label class="flex items-center gap-2"><input v-model="options.localPickup" type="checkbox" class="size-[18px] accent-black"> Local Pickup</label>
            <label class="flex items-center gap-2"><input v-model="options.supplyingShoes" type="checkbox" class="size-[18px] accent-black"> Supplying Shoes</label>
          </div>
        </div>
        <div class="w-full sm:w-1/2">
          <div class="rounded bg-white shadow-[0_3px_1px_-2px_rgba(0,0,0,.2),0_2px_2px_0_rgba(0,0,0,.14),0_1px_5px_0_rgba(0,0,0,.12)]">
            <img v-if="preview" :src="preview" :alt="shopItem?.name ?? 'Your design'" class="w-full object-contain">
          </div>
        </div>
      </div>

      <hr class="divider mx-auto w-4/5">

      <div class="grid grid-cols-2 gap-6 pt-3">
        <div class="text-right font-display">
          <h2 class="mt-2 text-4xl text-black md:text-5xl">Choose Your Size</h2>
          <hr class="divider mt-5 ml-auto w-[70%]">
          <p class="mt-4 text-body">
            We’re not taking orders right now: UptownID is on pause, so this is just a price estimate.
            <NuxtLink :to="backLink" class="underline">Back to {{ shopItemId ? 'the shop' : 'your design' }}</NuxtLink>
          </p>
          <hr class="divider mt-5 ml-auto w-[70%]">
        </div>
        <div class="grid grid-cols-1 content-start gap-2 sm:grid-cols-2">
          <button
            v-for="s in SIZES"
            :key="s"
            type="button"
            class="rounded border py-2 text-center font-display font-light"
            :class="size === s ? 'border-black bg-black text-white' : 'border-black/12 text-body hover:bg-black/4'"
            :aria-pressed="size === s"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.divider {
  height: 0.3rem;
  border: none;
  background-color: lightgray;
}
</style>
