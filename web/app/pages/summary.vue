<script setup lang="ts">
import type { ShopItem } from '~~/shared/types'
import { decodeDesign } from '~~/shared/design'
import { SUPPLIED_SHOES_CREDIT, formatPrice, type Quote } from '~~/shared/pricing'

useHead({ title: 'Order summary' })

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
const backLink = computed(() => (shopItemId ? '/shop' : { path: '/design', query: { shoe: shoeId, d: route.query.d } }))
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <NuxtLink :to="backLink" class="text-sm text-muted hover:text-ink">← Back to {{ shopItemId ? 'the shop' : 'your design' }}</NuxtLink>
    <h1 class="mt-3 mb-8 text-4xl">Order summary</h1>

    <div v-if="error || (!shopItemId && !shoeId)" class="card p-8 text-center text-muted">
      There’s nothing to summarize. <NuxtLink to="/design" class="underline">Design a pair</NuxtLink> first.
    </div>

    <div v-else class="grid gap-8 md:grid-cols-[1.3fr_1fr]">
      <div class="card self-start overflow-hidden">
        <img v-if="preview" :src="preview" alt="Your design" class="aspect-[8/5] w-full bg-canvas object-contain">
        <p v-if="shopItem" class="border-t border-line p-4 font-display text-xl">{{ shopItem.name }}</p>
      </div>

      <div class="space-y-6">
        <div class="card space-y-3 p-5">
          <label class="flex items-center justify-between gap-4 text-sm">
            <span>Local pickup <span class="text-muted">(no shipping)</span></span>
            <input v-model="options.localPickup" type="checkbox" class="size-5 accent-ink">
          </label>
          <label class="flex items-center justify-between gap-4 text-sm">
            <span>I’ll send my own pair <span class="text-muted">(−{{ formatPrice(SUPPLIED_SHOES_CREDIT) }})</span></span>
            <input v-model="options.supplyingShoes" type="checkbox" class="size-5 accent-ink">
          </label>
        </div>

        <div class="card p-5">
          <p class="label">Size</p>
          <select v-model="size" class="field">
            <option value="" disabled>Choose a size</option>
            <option v-for="s in SIZES" :key="s">{{ s }}</option>
          </select>
        </div>

        <dl v-if="quote" class="card space-y-2 p-5 text-sm">
          <div class="flex justify-between"><dt class="text-muted">Subtotal</dt><dd>{{ formatPrice(quote.subtotal) }}</dd></div>
          <div class="flex justify-between">
            <dt class="text-muted">Shipping <span class="text-xs">(2–6 weeks)</span></dt>
            <dd>{{ quote.shipping ? formatPrice(quote.shipping) : 'Free' }}</dd>
          </div>
          <div class="flex items-baseline justify-between border-t border-line pt-3">
            <dt class="font-semibold">Total</dt>
            <dd class="font-display text-3xl">{{ formatPrice(quote.total) }}</dd>
          </div>
        </dl>

        <div class="rounded-2xl bg-yellow/30 p-4 text-sm">
          <p class="font-semibold">We’re not taking orders right now.</p>
          <p class="mt-1 text-muted">UptownID is on pause, so this is just an estimate. Save your design to the gallery to keep it.</p>
        </div>
      </div>
    </div>
  </div>
</template>
