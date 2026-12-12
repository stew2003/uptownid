<script setup lang="ts">
import { designLayers, defaultSelection, type Layer } from '~~/shared/design'
import type { ShoeCatalog } from '~~/shared/types'

/** Edit the shoe's shadow (drawn under everything) or watermark (drawn on top at 50%). */
const props = defineProps<{ catalog: ShoeCatalog, layer: 'shadow' | 'watermark' }>()
const emit = defineEmits<{ saved: [] }>()

const asset = useAssetUrl()
const { form, run } = useAdmin()

const current = computed(() => props.catalog.shoe[props.layer])
const file = ref<File | null>(null)
const placement = ref({ x: 0, y: 0, width: props.catalog.shoe.width })
watch(current, (c) => {
  file.value = null
  placement.value = c ? { x: c.x, y: c.y, width: c.width } : { x: 0, y: 0, width: props.catalog.shoe.width }
}, { immediate: true })

const src = computed(() => file.value ? URL.createObjectURL(file.value) : asset(current.value?.path))

const layers = computed<Layer[]>(() => {
  const { shoe, parts, variants } = props.catalog
  const chosenIds = new Set(defaultSelection(props.catalog).values())
  const all = designLayers(shoe, parts, variants.filter((v) => chosenIds.has(v.id)))
  const draft: Layer = { key: 'draft', path: '', ...placement.value, opacity: props.layer === 'watermark' ? 0.5 : 1 }
  const others = all.filter((l) => l.key !== props.layer)
  return props.layer === 'shadow' ? [draft, ...others] : [...others, draft]
})

async function save() {
  const ok = await run(
    () => $fetch(`/api/admin/shoes/${props.catalog.shoe.id}/${props.layer}`, { method: 'PUT', body: form(placement.value, file.value) }),
    'Saved'
  )
  if (ok) emit('saved')
}
async function remove() {
  if (!confirm(`Remove the ${props.layer}?`)) return
  if (await run(() => $fetch(`/api/admin/shoes/${props.catalog.shoe.id}/${props.layer}`, { method: 'DELETE' }), 'Removed')) emit('saved')
}
const dirty = computed(() => {
  const c = current.value
  return !!file.value || (!!c && (c.x !== placement.value.x || c.y !== placement.value.y || c.width !== placement.value.width))
})
</script>

<template>
  <div>
    <PlacementEditor v-model="placement" :shoe="catalog.shoe" :layers="layers" :src="src" :parts="catalog.parts" />
    <div class="mt-4 flex flex-wrap items-end gap-3">
      <label class="block min-w-60 flex-1">
        <span class="label">{{ current ? 'Replace image' : 'Image' }}</span>
        <input type="file" accept="image/png,image/webp" class="field" @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null">
      </label>
      <button v-if="current" type="button" class="btn-danger" @click="remove">Remove</button>
      <button type="button" class="btn-primary" :disabled="!dirty || (!current && !file)" @click="save">Save {{ layer }}</button>
    </div>
  </div>
</template>
