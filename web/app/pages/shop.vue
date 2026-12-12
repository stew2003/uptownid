<script setup lang="ts">
import type { ShopItem } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

useHead({ title: 'Shop' })

const asset = useAssetUrl()
const { data: items } = await useFetch<ShopItem[]>('/api/shop', { default: () => [] })
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <h1 class="text-4xl">Shop</h1>
    <p class="mt-1 mb-8 text-muted">Ready-made designs from our artists.</p>

    <p v-if="!items.length" class="card p-10 text-center text-muted">
      The shop is empty right now, but you can <NuxtLink to="/design" class="underline">design your own</NuxtLink>.
    </p>

    <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="item in items" :key="item.id">
        <NuxtLink :to="{ path: '/summary', query: { item: item.id } }" class="card group block overflow-hidden">
          <img
            :src="asset(item.imagePath)"
            :alt="item.name"
            loading="lazy"
            class="aspect-square w-full bg-canvas object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          >
          <div class="flex items-baseline justify-between gap-3 border-t border-line px-4 py-3">
            <span class="truncate font-medium">{{ item.name }}</span>
            <span class="font-display text-lg">{{ formatPrice(item.price) }}</span>
          </div>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
