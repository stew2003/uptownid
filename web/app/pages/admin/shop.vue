<script setup lang="ts">
import type { ShopItem } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Shop' })

const asset = useAssetUrl()
const { form, run } = useAdmin()
const { data: items, refresh } = await useFetch<ShopItem[]>('/api/shop', { default: () => [] })

const draft = ref<{ id?: number, name: string, price: number, imagePath?: string } | null>(null)
const file = ref<File | null>(null)
const preview = computed(() => file.value ? URL.createObjectURL(file.value) : asset(draft.value?.imagePath))

function edit(item?: ShopItem) {
  file.value = null
  draft.value = item ? { id: item.id, name: item.name, price: toDollars(item.price), imagePath: item.imagePath } : { name: '', price: 200 }
}
async function save() {
  const d = draft.value!
  const body = form({ name: d.name, price: toCents(d.price) }, file.value)
  const ok = await run(
    () => d.id ? $fetch(`/api/admin/shop/${d.id}`, { method: 'PUT', body }) : $fetch('/api/admin/shop', { method: 'POST', body }),
    'Saved'
  )
  if (ok) { draft.value = null; await refresh() }
}
async function remove(id: number) {
  if (!confirm('Delete this item?')) return
  if (await run(() => $fetch(`/api/admin/shop/${id}`, { method: 'DELETE' }), 'Deleted')) { draft.value = null; await refresh() }
}
async function move(index: number, by: -1 | 1) {
  const ids = moved(items.value, index, by)
  if (ids && await run(() => $fetch('/api/admin/shop/reorder', { method: 'PUT', body: { ids } }))) await refresh()
}
</script>

<template>
  <div class="max-w-4xl">
    <div class="mb-8 flex items-center justify-between gap-4">
      <h1 class="text-3xl">Shop</h1>
      <button type="button" class="btn-primary" @click="edit()">New item</button>
    </div>

    <p v-if="!items.length" class="card p-8 text-center text-muted">The shop is empty.</p>
    <ul class="space-y-3">
      <li v-for="(item, i) in items" :key="item.id" class="card flex items-center gap-4 p-3">
        <img :src="asset(item.imagePath)" alt="" class="size-16 rounded-lg bg-canvas object-cover">
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium">{{ item.name }}</p>
          <p class="text-xs text-muted">{{ formatPrice(item.price) }}</p>
        </div>
        <button type="button" class="btn-ghost px-3 py-1.5" :disabled="i === 0" aria-label="Move up" @click="move(i, -1)">↑</button>
        <button type="button" class="btn-ghost px-3 py-1.5" :disabled="i === items.length - 1" aria-label="Move down" @click="move(i, 1)">↓</button>
        <button type="button" class="btn-ghost px-3 py-1.5" @click="edit(item)">Edit</button>
      </li>
    </ul>

    <AppDialog :open="!!draft" :title="draft?.id ? 'Edit item' : 'New item'" @update:open="(v) => !v && (draft = null)">
      <form v-if="draft" class="space-y-4" @submit.prevent="save">
        <label class="block"><span class="label">Name</span><input v-model="draft.name" required maxlength="100" class="field"></label>
        <label class="block"><span class="label">Price ($)</span><input v-model.number="draft.price" type="number" min="0" step="0.01" required class="field"></label>
        <img v-if="preview" :src="preview" alt="" class="aspect-square w-32 rounded-xl bg-canvas object-cover">
        <label class="block">
          <span class="label">Photo</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" :required="!draft.id" class="field" @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null">
        </label>
        <div class="flex gap-2">
          <button v-if="draft.id" type="button" class="btn-danger" @click="remove(draft.id)">Delete</button>
          <button class="btn-primary flex-1">Save</button>
        </div>
      </form>
    </AppDialog>
  </div>
</template>
