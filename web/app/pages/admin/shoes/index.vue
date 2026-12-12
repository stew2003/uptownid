<script setup lang="ts">
import type { Shoe } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Shoes' })

type ShoeRow = Shoe & { parts: number, variants: number }

const asset = useAssetUrl()
const { run } = useAdmin()
const { data: shoes } = await useFetch<ShoeRow[]>('/api/admin/shoes', { default: () => [] })

const draft = ref<{ name: string, price: number } | null>(null)
async function create() {
  let id: number | undefined
  const ok = await run(async () => {
    const shoe = await $fetch<Shoe>('/api/admin/shoes', { method: 'POST', body: { name: draft.value!.name, basePrice: toCents(draft.value!.price) } })
    id = shoe.id
  })
  if (ok && id) await navigateTo(`/admin/shoes/${id}`)
}
</script>

<template>
  <div class="max-w-4xl">
    <div class="mb-8 flex items-center justify-between gap-4">
      <h1 class="text-3xl">Shoes</h1>
      <button type="button" class="btn-primary" @click="draft = { name: '', price: 150 }">New shoe</button>
    </div>

    <p v-if="!shoes.length" class="card p-8 text-center text-muted">No shoes yet.</p>
    <ul class="space-y-3">
      <li v-for="shoe in shoes" :key="shoe.id">
        <NuxtLink :to="`/admin/shoes/${shoe.id}`" class="card flex items-center gap-4 p-3 hover:border-ink/30">
          <img v-if="shoe.previewPath" :src="asset(shoe.previewPath)" alt="" class="h-16 w-24 rounded-lg bg-canvas object-contain">
          <div v-else class="h-16 w-24 rounded-lg bg-canvas" />
          <div class="min-w-0 flex-1">
            <p class="font-medium">{{ shoe.name }}</p>
            <p class="text-xs text-muted">{{ formatPrice(shoe.basePrice) }} · {{ shoe.parts }} parts · {{ shoe.variants }} images</p>
          </div>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="shoe.published ? 'bg-emerald-100 text-emerald-800' : 'bg-canvas text-muted'"
          >{{ shoe.published ? 'Published' : 'Draft' }}</span>
        </NuxtLink>
      </li>
    </ul>

    <AppDialog :open="!!draft" title="New shoe" @update:open="(v) => !v && (draft = null)">
      <form v-if="draft" class="space-y-4" @submit.prevent="create">
        <label class="block"><span class="label">Name</span><input v-model="draft.name" required maxlength="100" class="field" placeholder="Air Force 1 Low"></label>
        <label class="block"><span class="label">Base price ($)</span><input v-model.number="draft.price" type="number" min="0" step="0.01" required class="field"></label>
        <p class="text-xs text-muted">New shoes start as drafts. You’ll upload the outline and images next.</p>
        <button class="btn-primary w-full">Create</button>
      </form>
    </AppDialog>
  </div>
</template>
