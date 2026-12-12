<script setup lang="ts">
import type { Option, Ring, Shoe, ShoeCatalog } from '~~/shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const id = Number(route.params.id)
const asset = useAssetUrl()
const toast = useToast()
const { form, run } = useAdmin()

const [{ data: catalog, refresh, error }, { data: rings }] = await Promise.all([
  useFetch<ShoeCatalog & { problems: string[] }>(`/api/admin/shoes/${id}`),
  useFetch<(Ring & { options: Option[] })[]>('/api/admin/catalog', { default: () => [] })
])
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Shoe not found', fatal: true })
useHead({ title: () => catalog.value?.shoe.name ?? 'Shoe' })

const tabs = [
  { key: 'details', label: 'Details' },
  { key: 'parts', label: 'Parts & images' },
  { key: 'layers', label: 'Shadow & watermark' }
] as const
type Tab = typeof tabs[number]['key']
const tab = computed<Tab>({
  get: () => (tabs.some((t) => t.key === route.query.tab) ? route.query.tab : 'details') as Tab,
  set: (value) => navigateTo({ query: { ...route.query, tab: value } }, { replace: true })
})

// Details
const details = ref({ name: '', price: 0 })
watch(() => catalog.value?.shoe, (s) => { if (s) details.value = { name: s.name, price: toDollars(s.basePrice) } }, { immediate: true })
async function saveDetails() {
  const body = { name: details.value.name, basePrice: toCents(details.value.price) }
  if (await run(() => $fetch(`/api/admin/shoes/${id}`, { method: 'PUT', body }), 'Saved')) await refresh()
}
async function setPublished(published: boolean) {
  if (await run(() => $fetch(`/api/admin/shoes/${id}`, { method: 'PUT', body: { published } }), published ? 'Published' : 'Unpublished')) await refresh()
}
async function deleteShoe() {
  if (!confirm(`Delete “${catalog.value?.shoe.name}” and all of its images? Gallery entries are kept.`)) return
  if (await run(() => $fetch(`/api/admin/shoes/${id}`, { method: 'DELETE' }), 'Deleted')) await navigateTo('/admin/shoes')
}

async function uploadOutline(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  await run(async () => {
    const res = await $fetch<{ added: number, removed: number, warning: string | null }>(`/api/admin/shoes/${id}/outline`, { method: 'PUT', body: form({}, file) })
    toast.show(`Outline saved: ${res.added} parts added, ${res.removed} removed`, 'success')
    if (res.warning) toast.show(res.warning)
    await refresh()
  })
  input.value = ''
}
async function uploadPreview(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (await run(() => $fetch<Shoe>(`/api/admin/shoes/${id}/preview`, { method: 'PUT', body: form({}, file) }), 'Preview saved')) await refresh()
  input.value = ''
}
</script>

<template>
  <div v-if="catalog" class="max-w-6xl">
    <NuxtLink to="/admin/shoes" class="text-sm text-muted hover:text-ink">← Shoes</NuxtLink>
    <div class="mt-2 mb-6 flex flex-wrap items-center gap-3">
      <h1 class="text-3xl">{{ catalog.shoe.name }}</h1>
      <span
        class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
        :class="catalog.shoe.published ? 'bg-emerald-100 text-emerald-800' : 'bg-white text-muted'"
      >{{ catalog.shoe.published ? 'Published' : 'Draft' }}</span>
      <div class="ml-auto flex gap-2">
        <NuxtLink v-if="catalog.shoe.published" :to="{ path: '/', query: { shoe: id }, hash: '#lab' }" target="_blank" class="btn-ghost">Open designer</NuxtLink>
        <button v-if="catalog.shoe.published" type="button" class="btn-ghost" @click="setPublished(false)">Unpublish</button>
        <button v-else type="button" class="btn-primary" :disabled="catalog.problems.length > 0" @click="setPublished(true)">Publish</button>
      </div>
    </div>

    <div v-if="catalog.problems.length" class="mb-6 rounded-2xl bg-yellow/40 p-4 text-sm">
      <p class="mb-1 font-semibold">Before this shoe can be published:</p>
      <ul class="list-inside list-disc text-ink/80">
        <li v-for="p in catalog.problems" :key="p">{{ p }}</li>
      </ul>
    </div>

    <nav class="mb-6 flex gap-1 border-b border-line" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        role="tab"
        :aria-selected="tab === t.key"
        class="-mb-px border-b-2 px-4 py-2 text-sm font-medium"
        :class="tab === t.key ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'"
        @click="tab = t.key"
      >
        {{ t.label }}
      </button>
    </nav>

    <div v-if="tab === 'details'" class="grid items-start gap-6 lg:grid-cols-2">
      <form class="card space-y-4 p-5" @submit.prevent="saveDetails">
        <h2 class="text-xl">Details</h2>
        <label class="block"><span class="label">Name</span><input v-model="details.name" required maxlength="100" class="field"></label>
        <label class="block"><span class="label">Base price ($)</span><input v-model.number="details.price" type="number" min="0" step="0.01" required class="field"></label>
        <button class="btn-primary">Save</button>
      </form>

      <div class="card space-y-3 p-5">
        <h2 class="text-xl">Outline</h2>
        <p class="text-sm text-muted">
          An SVG with one <code>&lt;path id="…"&gt;</code> per customizable part. Its viewBox sets the coordinate space for every image.
          Re-uploading keeps images for parts whose ids still exist.
        </p>
        <p v-if="catalog.shoe.width" class="text-sm">{{ catalog.parts.length }} parts · {{ catalog.shoe.width }} × {{ catalog.shoe.height }}</p>
        <input type="file" accept="image/svg+xml,.svg" class="field" @change="uploadOutline">
      </div>

      <div class="card space-y-3 p-5">
        <h2 class="text-xl">Preview</h2>
        <p class="text-sm text-muted">Shown in the shoe picker.</p>
        <img v-if="catalog.shoe.previewPath" :src="asset(catalog.shoe.previewPath)" alt="" class="aspect-[8/5] w-full rounded-xl bg-canvas object-contain">
        <input type="file" accept="image/png,image/jpeg,image/webp" class="field" @change="uploadPreview">
      </div>

      <div class="card space-y-3 p-5">
        <h2 class="text-xl">Danger zone</h2>
        <p class="text-sm text-muted">Deletes the shoe, its parts and every image. Gallery entries stay.</p>
        <button type="button" class="btn-danger" @click="deleteShoe">Delete shoe</button>
      </div>
    </div>

    <PartImagesEditor v-else-if="tab === 'parts'" :catalog="catalog" :rings="rings" @saved="refresh" />

    <div v-else class="grid gap-8 xl:grid-cols-2">
      <p v-if="!catalog.shoe.width" class="card p-8 text-center text-muted xl:col-span-2">Upload an outline SVG first.</p>
      <template v-else>
        <section>
          <h2 class="mb-1 text-xl">Shadow</h2>
          <p class="mb-3 text-sm text-muted">Drawn beneath the shoe.</p>
          <LayerImageEditor :catalog="catalog" layer="shadow" @saved="refresh" />
        </section>
        <section>
          <h2 class="mb-1 text-xl">Watermark</h2>
          <p class="mb-3 text-sm text-muted">Drawn over the shoe at 50% opacity.</p>
          <LayerImageEditor :catalog="catalog" layer="watermark" @saved="refresh" />
        </section>
      </template>
    </div>
  </div>
</template>
