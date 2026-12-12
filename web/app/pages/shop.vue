<script setup lang="ts">
import type { ShopItem } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

useHead({ title: 'Shop' })

const asset = useAssetUrl()
const { data: items } = await useFetch<ShopItem[]>('/api/shop', { default: () => [] })
</script>

<template>
  <div class="mx-auto w-[95%]">
    <p v-if="!items.length" class="py-16 text-center font-display text-2xl text-soft">
      the shop is empty right now. <NuxtLink to="/" class="underline hover:text-body">design your own.</NuxtLink>
    </p>
    <ul class="flex flex-wrap">
      <li v-for="item in items" :key="item.id" class="tile w-1/2 sm:w-1/3">
        <NuxtLink :to="{ path: '/cart', query: { item: item.id } }" class="relative block shadow-[0_2px_1px_-1px_rgba(0,0,0,.2),0_1px_1px_0_rgba(0,0,0,.14),0_1px_3px_0_rgba(0,0,0,.12)]">
          <img :src="asset(item.imagePath)" :alt="item.name" loading="lazy" class="block aspect-square w-full bg-canvas object-cover">
          <div class="tags">
            <span>"{{ item.name }}"</span><br>
            <span>{{ formatPrice(item.price) }}</span>
          </div>
          <div class="purchase">purchase</div>
        </NuxtLink>
      </li>
    </ul>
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
.purchase {
  position: absolute;
  right: 0;
  bottom: 0;
  margin: 0 10px 7px 0;
  padding: 0 8px 2px;
  font-size: 2vw;
  background-color: var(--color-go);
  color: white;
}
@media (min-width: 600px) { .tags { font-size: 2vw; } }
@media (min-width: 800px) { .tags, .purchase { font-size: 1.5vw; } }
@media (min-width: 1200px) {
  .tags { font-size: 1vw; }
  .tile { padding: 0 2px 4px; }
}
</style>
