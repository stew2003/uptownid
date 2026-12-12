<script setup lang="ts">
import type { Layer } from '~~/shared/design'
import type { Part, Shoe } from '~~/shared/types'

const props = defineProps<{
  shoe: Shoe
  parts: Part[]
  layers: Layer[]
  activePartId?: number | null
  /** Show clickable part outlines (off for static previews). */
  interactive?: boolean
}>()
const emit = defineEmits<{ select: [partId: number] }>()

const asset = useAssetUrl()
const pct = (value: number, total: number) => `${(value / total) * 100}%`

// Hit-test topmost parts first: later paths in the SVG sit on top
const hitParts = computed(() => [...props.parts].sort((a, b) => a.position - b.position))
const loaded = ref(new Set<string>())
// Only show the spinner on first load; later material swaps just fade in
const firstLoad = computed(() => !props.layers.every((l) => loaded.value.has(l.path)))
const showSpinner = ref(true)
watch(firstLoad, (loading) => { if (!loading) showSpinner.value = false }, { immediate: true })

// Server-rendered images may finish loading before hydration, so their load event is missed
const imgs = useTemplateRef<HTMLImageElement[]>('imgs')
onMounted(() => {
  const done = (imgs.value ?? []).filter((img) => img.complete).map((img) => img.dataset.path!)
  if (done.length) loaded.value = new Set([...loaded.value, ...done])
})
</script>

<template>
  <div
    class="relative w-full select-none"
    :style="{ aspectRatio: `${shoe.width} / ${shoe.height}` }"
  >
    <img
      v-for="layer in layers"
      :key="layer.key + layer.path"
      ref="imgs"
      :src="asset(layer.path)"
      :data-path="layer.path"
      alt=""
      draggable="false"
      class="pointer-events-none absolute h-auto max-w-none transition-opacity duration-200"
      :class="layer.partId != null && layer.partId === activePartId ? 'active-part' : ''"
      :style="{
        left: pct(layer.x, shoe.width),
        top: pct(layer.y, shoe.height),
        width: pct(layer.width, shoe.width),
        opacity: layer.opacity
      }"
      @load="loaded = new Set(loaded).add(layer.path)"
      @error="loaded = new Set(loaded).add(layer.path)"
    >

    <svg
      v-if="interactive"
      :viewBox="`0 0 ${shoe.width} ${shoe.height}`"
      class="absolute inset-0 size-full overflow-visible"
      role="group"
      aria-label="Shoe parts"
    >
      <path
        v-for="part in hitParts"
        :key="part.id"
        :d="part.pathData"
        role="button"
        tabindex="0"
        :aria-label="part.name"
        :aria-pressed="part.id === activePartId"
        class="cursor-pointer fill-transparent stroke-transparent outline-none focus-visible:stroke-body"
        stroke-width="2.5"
        vector-effect="non-scaling-stroke"
        @click="emit('select', part.id)"
        @keydown.enter.prevent="emit('select', part.id)"
        @keydown.space.prevent="emit('select', part.id)"
      >
        <title>{{ part.name }}</title>
      </path>
    </svg>

    <div v-if="showSpinner" class="absolute inset-0 grid place-items-center">
      <span class="size-8 animate-spin rounded-full border-2 border-white/60 border-t-soft" aria-label="Loading" />
    </div>
  </div>
</template>

<style scoped>
/* The original's highlight: a thin white glow around the selected part */
.active-part {
  filter: drop-shadow(0.5px 0.5px 1px white) drop-shadow(-0.5px 0.5px 1px white)
    drop-shadow(0.5px -0.5px 1px white) drop-shadow(-0.5px -0.5px 1px white);
  z-index: 1;
}
</style>
