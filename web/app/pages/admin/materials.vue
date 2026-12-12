<script setup lang="ts">
import type { Option, Ring } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Materials' })

type RingWithOptions = Ring & { options: Option[] }

const asset = useAssetUrl()
const { form, run } = useAdmin()
const { data: rings, refresh } = await useFetch<RingWithOptions[]>('/api/admin/catalog', { default: () => [] })

// Ring dialog: create or edit
const ringDraft = ref<{ id?: number, name: string, price: number } | null>(null)
function editRing(ring?: Ring) {
  ringDraft.value = ring ? { id: ring.id, name: ring.name, price: toDollars(ring.price) } : { name: '', price: 0 }
}
async function saveRing() {
  const d = ringDraft.value!
  const body = { name: d.name, price: toCents(d.price) }
  const ok = await run(
    () => d.id ? $fetch(`/api/admin/rings/${d.id}`, { method: 'PUT', body }) : $fetch('/api/admin/rings', { method: 'POST', body }),
    'Saved'
  )
  if (ok) { ringDraft.value = null; await refresh() }
}
async function deleteRing(ring: RingWithOptions) {
  const what = ring.options.length ? ` and its ${ring.options.length} materials (and every shoe image that uses them)` : ''
  if (!confirm(`Delete “${ring.name}”${what}?`)) return
  if (await run(() => $fetch(`/api/admin/rings/${ring.id}`, { method: 'DELETE' }), 'Deleted')) await refresh()
}
async function moveRing(index: number, by: -1 | 1) {
  const ids = moved(rings.value, index, by)
  if (ids && await run(() => $fetch('/api/admin/rings/reorder', { method: 'PUT', body: { ids } }))) await refresh()
}

// Option dialog
const optionDraft = ref<{ id?: number, ringId: number, name: string, iconPath?: string | null } | null>(null)
const optionFile = ref<File | null>(null)
function editOption(ringId: number, option?: Option) {
  optionFile.value = null
  optionDraft.value = option ? { ...option } : { ringId, name: '' }
}
async function saveOption() {
  const d = optionDraft.value!
  const body = form({ name: d.name, ringId: d.ringId }, optionFile.value)
  const ok = await run(
    () => d.id
      ? $fetch(`/api/admin/options/${d.id}`, { method: 'PUT', body })
      : $fetch('/api/admin/options', { method: 'POST', body }),
    'Saved'
  )
  if (ok) { optionDraft.value = null; await refresh() }
}
async function deleteOption(option: Option) {
  if (!confirm(`Delete “${option.name}”? Every shoe image in this material is deleted too.`)) return
  if (await run(() => $fetch(`/api/admin/options/${option.id}`, { method: 'DELETE' }), 'Deleted')) {
    optionDraft.value = null
    await refresh()
  }
}
async function moveOption(ring: RingWithOptions, index: number, by: -1 | 1) {
  const ids = moved(ring.options, index, by)
  if (ids && await run(() => $fetch('/api/admin/options/reorder', { method: 'PUT', body: { ids } }))) await refresh()
}

const optionPreview = computed(() =>
  optionFile.value ? URL.createObjectURL(optionFile.value) : asset(optionDraft.value?.iconPath)
)
</script>

<template>
  <div class="max-w-4xl">
    <div class="mb-2 flex items-center justify-between gap-4">
      <h1 class="text-3xl">Materials</h1>
      <button type="button" class="btn-primary" @click="editRing()">New ring</button>
    </div>
    <p class="mb-8 text-sm text-muted">
      A ring is a group of materials shown around the shoe. Its price is added once per material used on a non-default part.
    </p>

    <p v-if="!rings.length" class="card p-8 text-center text-muted">No rings yet.</p>

    <section v-for="(ring, i) in rings" :key="ring.id" class="card mb-4 p-5">
      <header class="mb-4 flex flex-wrap items-center gap-3">
        <h2 class="text-xl">{{ ring.name }}</h2>
        <span class="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-semibold">+{{ formatPrice(ring.price) }}</span>
        <div class="ml-auto flex gap-1">
          <button type="button" class="btn-ghost px-3 py-1.5" :disabled="i === 0" aria-label="Move up" @click="moveRing(i, -1)">↑</button>
          <button type="button" class="btn-ghost px-3 py-1.5" :disabled="i === rings.length - 1" aria-label="Move down" @click="moveRing(i, 1)">↓</button>
          <button type="button" class="btn-ghost px-3 py-1.5" @click="editRing(ring)">Edit</button>
          <button type="button" class="btn-danger px-3 py-1.5" @click="deleteRing(ring)">Delete</button>
        </div>
      </header>

      <ul class="flex flex-wrap gap-3">
        <li v-for="(option, j) in ring.options" :key="option.id" class="group relative">
          <button type="button" class="flex w-20 flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-canvas" @click="editOption(ring.id, option)">
            <img :src="asset(option.iconPath)" :alt="option.name" class="size-12 rounded-full border border-line object-cover">
            <span class="w-full truncate text-center text-xs">{{ option.name }}</span>
          </button>
          <div class="absolute -top-1 right-0 hidden gap-0.5 group-hover:flex">
            <button v-if="j > 0" type="button" class="rounded bg-white px-1 text-xs shadow" aria-label="Move left" @click="moveOption(ring, j, -1)">←</button>
            <button v-if="j < ring.options.length - 1" type="button" class="rounded bg-white px-1 text-xs shadow" aria-label="Move right" @click="moveOption(ring, j, 1)">→</button>
          </div>
        </li>
        <li>
          <button type="button" class="flex w-20 flex-col items-center gap-1.5 rounded-xl p-2 text-muted hover:bg-canvas hover:text-ink" @click="editOption(ring.id)">
            <span class="grid size-12 place-items-center rounded-full border border-dashed border-current text-xl">+</span>
            <span class="text-xs">Add</span>
          </button>
        </li>
      </ul>
    </section>

    <AppDialog :open="!!ringDraft" :title="ringDraft?.id ? 'Edit ring' : 'New ring'" @update:open="(v) => !v && (ringDraft = null)">
      <form v-if="ringDraft" class="space-y-4" @submit.prevent="saveRing">
        <label class="block"><span class="label">Name</span><input v-model="ringDraft.name" required maxlength="100" class="field"></label>
        <label class="block"><span class="label">Price ($)</span><input v-model.number="ringDraft.price" type="number" min="0" step="0.01" required class="field"></label>
        <button class="btn-primary w-full">Save</button>
      </form>
    </AppDialog>

    <AppDialog :open="!!optionDraft" :title="optionDraft?.id ? 'Edit material' : 'New material'" @update:open="(v) => !v && (optionDraft = null)">
      <form v-if="optionDraft" class="space-y-4" @submit.prevent="saveOption">
        <label class="block"><span class="label">Name</span><input v-model="optionDraft.name" required maxlength="100" class="field"></label>
        <label class="block">
          <span class="label">Ring</span>
          <select v-model.number="optionDraft.ringId" class="field">
            <option v-for="r in rings" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </label>
        <div class="flex items-center gap-4">
          <img v-if="optionPreview" :src="optionPreview" alt="" class="size-14 shrink-0 rounded-full border border-line object-cover">
          <label class="block flex-1">
            <span class="label">Icon (PNG, JPEG or WebP)</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" :required="!optionDraft.id" class="field" @change="optionFile = ($event.target as HTMLInputElement).files?.[0] ?? null">
          </label>
        </div>
        <div class="flex gap-2">
          <button v-if="optionDraft.id" type="button" class="btn-danger" @click="deleteOption(optionDraft as Option)">Delete</button>
          <button class="btn-primary flex-1">Save</button>
        </div>
      </form>
    </AppDialog>
  </div>
</template>
