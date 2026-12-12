<script setup lang="ts">
import type { Layer } from '~~/shared/design'
import type { Part, Shoe } from '~~/shared/types'

/**
 * Position one image on the shoe. `layers` is the whole design in draw order; the layer
 * with key "draft" is the one being edited: it is drawn from `src` at the v-model position
 * and can be dragged. Units are the outline's viewBox units, the same ones the API stores.
 */
const props = defineProps<{
  shoe: Pick<Shoe, 'width' | 'height'>
  layers: Layer[]
  src: string | null
  parts?: Part[]
  activePartId?: number | null
}>()
const placement = defineModel<{ x: number, y: number, width: number }>({ required: true })

const asset = useAssetUrl()
const pct = (value: number, total: number) => `${(value / total) * 100}%`
const showOutline = ref(true)
const dimOthers = ref(false)

const stage = useTemplateRef<HTMLDivElement>('stage')
let drag: { startX: number, startY: number, x: number, y: number, scale: number } | null = null

function onPointerDown(e: PointerEvent) {
  if (!stage.value) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  drag = {
    startX: e.clientX,
    startY: e.clientY,
    x: placement.value.x,
    y: placement.value.y,
    scale: props.shoe.width / stage.value.clientWidth
  }
}
function onPointerMove(e: PointerEvent) {
  if (!drag) return
  placement.value = {
    ...placement.value,
    x: Math.round(drag.x + (e.clientX - drag.startX) * drag.scale),
    y: Math.round(drag.y + (e.clientY - drag.startY) * drag.scale)
  }
}
function onPointerUp() { drag = null }

function nudge(e: KeyboardEvent) {
  const step = e.shiftKey ? 10 : 1
  const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  const m = moves[e.key]
  if (!m) return
  e.preventDefault()
  placement.value = { ...placement.value, x: placement.value.x + m[0], y: placement.value.y + m[1] }
}

// The active part's outline, used for "fit to part"
const activePath = useTemplateRef<SVGPathElement>('activePath')
const activePart = computed(() => props.parts?.find((p) => p.id === props.activePartId))
function fitToPart() {
  const box = activePath.value?.getBBox()
  if (box) placement.value = { x: Math.round(box.x), y: Math.round(box.y), width: Math.max(1, Math.round(box.width)) }
}
function fillCanvas() {
  placement.value = { x: 0, y: 0, width: props.shoe.width }
}

const update = (key: 'x' | 'y' | 'width', value: number) => {
  if (Number.isFinite(value)) placement.value = { ...placement.value, [key]: Math.round(value) }
}
</script>

<template>
  <div>
    <div
      ref="stage"
      class="relative w-full touch-none overflow-hidden rounded-xl border border-line bg-canvas select-none"
      :style="{ aspectRatio: `${shoe.width} / ${shoe.height}` }"
    >
      <template v-for="layer in layers" :key="layer.key">
        <img
          v-if="layer.key === 'draft' && src"
          :src="src"
          alt="Image being placed"
          draggable="false"
          tabindex="0"
          class="absolute h-auto max-w-none cursor-move outline-2 outline-offset-0 outline-magenta/70 outline-dashed focus-visible:outline-solid"
          :style="{
            left: pct(placement.x, shoe.width),
            top: pct(placement.y, shoe.height),
            width: pct(placement.width, shoe.width),
            opacity: layer.opacity
          }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @keydown="nudge"
        >
        <img
          v-else-if="layer.key !== 'draft'"
          :src="asset(layer.path)"
          alt=""
          draggable="false"
          class="pointer-events-none absolute h-auto max-w-none transition-opacity"
          :style="{
            left: pct(layer.x, shoe.width),
            top: pct(layer.y, shoe.height),
            width: pct(layer.width, shoe.width),
            opacity: dimOthers ? layer.opacity * 0.25 : layer.opacity
          }"
        >
      </template>

      <svg
        v-if="parts?.length"
        v-show="showOutline"
        :viewBox="`0 0 ${shoe.width} ${shoe.height}`"
        class="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        <path
          v-for="part in parts"
          :key="part.id"
          :d="part.pathData"
          fill="none"
          class="stroke-ink/25"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
        />
        <path
          v-if="activePart"
          ref="activePath"
          :d="activePart.pathData"
          fill="none"
          class="stroke-magenta"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <p v-if="!src" class="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs text-muted shadow-sm">Choose an image to place it</p>
    </div>

    <div class="mt-3 flex flex-wrap items-end gap-3">
      <label v-for="key in (['x', 'y', 'width'] as const)" :key="key" class="w-24">
        <span class="label">{{ key }}</span>
        <input type="number" :value="placement[key]" class="field py-1.5" @input="update(key, ($event.target as HTMLInputElement).valueAsNumber)">
      </label>
      <button type="button" class="btn-ghost px-3 py-1.5" @click="fillCanvas">Fill canvas</button>
      <button v-if="activePart" type="button" class="btn-ghost px-3 py-1.5" @click="fitToPart">Fit to part</button>
      <div class="ml-auto flex gap-4 text-xs text-muted">
        <label class="flex items-center gap-1.5"><input v-model="showOutline" type="checkbox"> Outline</label>
        <label class="flex items-center gap-1.5"><input v-model="dimOthers" type="checkbox"> Dim others</label>
      </div>
    </div>
    <p class="mt-2 text-xs text-muted">Drag the image, or focus it and use the arrow keys (Shift for 10).</p>
  </div>
</template>
