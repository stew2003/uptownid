<script setup lang="ts">
import { designLayers, defaultSelection, type Layer } from '~~/shared/design'
import type { Option, Ring, ShoeCatalog, Variant } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

/**
 * Parts are the shapes in the outline SVG. Each part gets one image per material
 * ("variant"); the default one is what a fresh design shows.
 */
const props = defineProps<{ catalog: ShoeCatalog, rings: (Ring & { options: Option[] })[] }>()
const emit = defineEmits<{ saved: [] }>()

const asset = useAssetUrl()
const { form, run } = useAdmin()

const parts = computed(() => props.catalog.parts)
const partId = ref<number | null>(parts.value[0]?.id ?? null)
const part = computed(() => parts.value.find((p) => p.id === partId.value) ?? null)
const partVariants = computed(() => props.catalog.variants.filter((v) => v.partId === partId.value))
const variantFor = (optionId: number) => partVariants.value.find((v) => v.optionId === optionId)

// Part list
const partName = ref('')
watch(part, (p) => { partName.value = p?.name ?? '' }, { immediate: true })
async function renamePart() {
  if (!part.value || partName.value === part.value.name) return
  if (await run(() => $fetch(`/api/admin/parts/${part.value!.id}`, { method: 'PUT', body: { name: partName.value } }), 'Renamed')) emit('saved')
}
async function movePart(index: number, by: -1 | 1) {
  const ids = moved(parts.value, index, by)
  if (ids && await run(() => $fetch('/api/admin/parts/reorder', { method: 'PUT', body: { ids } }))) emit('saved')
}

// Variant being added or edited
const optionId = ref<number | null>(null)
const editing = computed(() => optionId.value == null ? null : variantFor(optionId.value) ?? null)
const option = computed(() => props.rings.flatMap((r) => r.options).find((o) => o.id === optionId.value))
const file = ref<File | null>(null)
const placement = ref({ x: 0, y: 0, width: 0 })
const price = ref(0)

function pick(id: number) {
  optionId.value = id
  file.value = null
  const v = variantFor(id)
  // New images start where this part's other images are, or fill the canvas
  const like = v ?? partVariants.value[0]
  placement.value = like ? { x: like.x, y: like.y, width: like.width } : { x: 0, y: 0, width: props.catalog.shoe.width }
  price.value = v ? toDollars(v.price) : toDollars(partVariants.value[0]?.price ?? 0)
}
watch(partId, () => { optionId.value = null })

const src = computed(() => file.value ? URL.createObjectURL(file.value) : asset(editing.value?.imagePath))

const layers = computed<Layer[]>(() => {
  const { shoe } = props.catalog
  const chosenIds = new Set(defaultSelection(props.catalog).values())
  const chosen: Variant[] = props.catalog.variants.filter((v) => chosenIds.has(v.id) && v.partId !== partId.value)
  if (partId.value != null) {
    chosen.push({ id: -1, partId: partId.value, optionId: 0, imagePath: '', price: 0, ...placement.value })
  }
  return designLayers(shoe, parts.value, chosen).map((l) => l.key === 'variant--1' ? { ...l, key: 'draft' } : l)
})

const dirty = computed(() => {
  const v = editing.value
  if (!v) return !!file.value
  return !!file.value || v.x !== placement.value.x || v.y !== placement.value.y || v.width !== placement.value.width || v.price !== toCents(price.value)
})

async function save() {
  const fields = { ...placement.value, price: toCents(price.value) }
  const ok = editing.value
    ? await run(() => $fetch(`/api/admin/variants/${editing.value!.id}`, { method: 'PUT', body: form(fields, file.value) }), 'Saved')
    : await run(() => $fetch('/api/admin/variants', {
        method: 'POST',
        body: form({ ...fields, partId: partId.value, optionId: optionId.value }, file.value)
      }), 'Added')
  if (ok) { file.value = null; emit('saved') }
}
async function makeDefault() {
  if (!part.value || !editing.value) return
  const ok = await run(() => $fetch(`/api/admin/parts/${part.value!.id}`, {
    method: 'PUT',
    body: { name: part.value!.name, defaultVariantId: editing.value!.id }
  }), 'Default updated')
  if (ok) emit('saved')
}
async function remove() {
  if (!editing.value || !confirm(`Delete the ${option.value?.name} image for ${part.value?.name}?`)) return
  if (await run(() => $fetch(`/api/admin/variants/${editing.value!.id}`, { method: 'DELETE' }), 'Deleted')) {
    optionId.value = null
    emit('saved')
  }
}
</script>

<template>
  <div v-if="!parts.length" class="card p-8 text-center text-muted">Upload an outline SVG on the Details tab first.</div>

  <div v-else class="grid gap-6 lg:grid-cols-[14rem_1fr]">
    <!-- Parts, in draw order -->
    <div>
      <p class="label mb-2">Parts · drawn bottom to top</p>
      <ol class="card divide-y divide-line overflow-hidden">
        <li v-for="(p, i) in parts" :key="p.id" class="group flex items-center" :class="p.id === partId ? 'bg-canvas' : ''">
          <button type="button" class="min-w-0 flex-1 px-3 py-2 text-left text-sm" @click="partId = p.id">
            <span class="block truncate" :class="p.id === partId ? 'font-semibold' : ''">{{ p.name }}</span>
            <span class="text-xs text-muted">
              {{ catalog.variants.filter((v) => v.partId === p.id).length }} images
              <span v-if="p.defaultVariantId == null" class="text-accent">· no default</span>
            </span>
          </button>
          <div class="hidden pr-2 group-hover:flex">
            <button type="button" class="px-1 text-xs" :disabled="i === 0" aria-label="Move down a layer" @click="movePart(i, -1)">↑</button>
            <button type="button" class="px-1 text-xs" :disabled="i === parts.length - 1" aria-label="Move up a layer" @click="movePart(i, 1)">↓</button>
          </div>
        </li>
      </ol>
    </div>

    <div v-if="part" class="min-w-0">
      <form class="mb-5 flex items-end gap-2" @submit.prevent="renamePart">
        <label class="block flex-1">
          <span class="label">Part name <span class="font-normal normal-case">(svg id “{{ part.svgId }}”)</span></span>
          <input v-model="partName" required maxlength="100" class="field">
        </label>
        <button class="btn-ghost" :disabled="partName === part.name">Rename</button>
      </form>

      <!-- Materials: filled = has an image for this part -->
      <div v-for="ring in rings" :key="ring.id" class="mb-4">
        <p class="label mb-2">{{ ring.name }} · +{{ formatPrice(ring.price) }}</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="o in ring.options"
            :key="o.id"
            type="button"
            class="relative rounded-full p-0.5 ring-2 transition"
            :class="[
              o.id === optionId ? 'ring-magenta' : 'ring-transparent hover:ring-line',
              variantFor(o.id) ? '' : 'opacity-35 grayscale hover:opacity-70'
            ]"
            :title="`${o.name}${variantFor(o.id) ? '' : ' (no image yet)'}`"
            @click="pick(o.id)"
          >
            <img :src="asset(o.iconPath)" :alt="o.name" class="size-9 rounded-full object-cover">
            <span v-if="variantFor(o.id) && variantFor(o.id)!.id === part.defaultVariantId" class="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-ink text-[9px] text-white" title="Default">★</span>
          </button>
        </div>
      </div>
      <p v-if="!rings.length" class="text-sm text-muted">Add materials on the <NuxtLink to="/admin/materials" class="underline">Materials</NuxtLink> page first.</p>

      <!-- Image for the chosen material -->
      <div v-if="option" class="card mt-6 p-5">
        <div class="mb-4 flex flex-wrap items-center gap-3">
          <h3 class="text-xl">{{ part.name }} · {{ option.name }}</h3>
          <span v-if="editing && editing.id === part.defaultVariantId" class="rounded-full bg-ink px-2.5 py-0.5 text-xs text-white">Default</span>
          <span v-else-if="!editing" class="rounded-full bg-canvas px-2.5 py-0.5 text-xs text-muted">New</span>
        </div>

        <PlacementEditor v-model="placement" :shoe="catalog.shoe" :layers="layers" :src="src" :parts="parts" :active-part-id="part.id" />

        <div class="mt-4 flex flex-wrap items-end gap-3">
          <label class="block min-w-56 flex-1">
            <span class="label">{{ editing ? 'Replace image' : 'Image' }}</span>
            <input :key="`${part.id}-${option.id}`" type="file" accept="image/png,image/webp" class="field" @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null">
          </label>
          <label class="block w-28">
            <span class="label">Extra ($)</span>
            <input v-model.number="price" type="number" min="0" step="0.01" class="field">
          </label>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button v-if="editing" type="button" class="btn-danger" @click="remove">Delete</button>
          <button v-if="editing && editing.id !== part.defaultVariantId" type="button" class="btn-ghost" @click="makeDefault">Make default</button>
          <button type="button" class="btn-primary ml-auto" :disabled="!dirty || (!editing && !file)" @click="save">
            {{ editing ? 'Save' : 'Add image' }}
          </button>
        </div>
      </div>
      <p v-else class="mt-6 text-sm text-muted">Pick a material to add or edit its image. Faded ones don’t have an image for this part yet.</p>
    </div>
  </div>
</template>
