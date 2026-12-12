<script setup lang="ts">
import type { Option, Ring } from '~~/shared/types'
import { formatPrice } from '~~/shared/pricing'

/**
 * Material swatches for the selected part, in one of two layouts:
 * - "ring": icons on an ellipse around the shoe (the original UptownID look), desktop
 * - "strip": a scrollable row under the shoe, mobile
 */
const props = defineProps<{
  layout: 'ring' | 'strip'
  rings: { ring: Ring, options: Option[] }[]
  activeRing: { ring: Ring, options: Option[] } | null
  activeOptionId: number | null
}>()
const emit = defineEmits<{ choose: [optionId: number], cycle: [step: 1 | -1], ring: [ringId: number] }>()

const asset = useAssetUrl()

function ringPosition(index: number, count: number) {
  const angle = (index / count) * 2 * Math.PI - Math.PI / 2
  return {
    left: `${50 + 47 * Math.cos(angle)}%`,
    top: `${50 + 45 * Math.sin(angle)}%`
  }
}
const options = computed(() => props.activeRing?.options ?? [])
</script>

<template>
  <!-- Desktop: icons around the shoe. The parent positions this over the stage. -->
  <div v-if="layout === 'ring'" class="pointer-events-none absolute inset-0">
    <TransitionGroup
      enter-from-class="scale-50 opacity-0"
      leave-to-class="scale-50 opacity-0"
      enter-active-class="transition duration-300"
      leave-active-class="transition duration-150 absolute"
    >
      <button
        v-for="(option, i) in options"
        :key="`${activeRing?.ring.id}-${option.id}`"
        type="button"
        class="group pointer-events-auto absolute aspect-square w-[clamp(2.25rem,5.5%,3.5rem)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110"
        :style="{ ...ringPosition(i, options.length), transitionDelay: `${i * 12}ms` }"
        :aria-label="option.name"
        :aria-pressed="option.id === activeOptionId"
        @click="emit('choose', option.id)"
      >
        <img
          :src="asset(option.iconPath)"
          alt=""
          class="size-full rounded-full object-cover ring-offset-2 ring-offset-canvas"
          :class="option.id === activeOptionId ? 'ring-2 ring-ink' : 'shadow-md'"
        >
        <span
          class="pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded bg-ink px-2 py-0.5 text-[11px] whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {{ option.name }}
        </span>
      </button>
    </TransitionGroup>
  </div>

  <!-- Mobile: ring tabs + a swatch row -->
  <div v-else class="space-y-3">
    <div v-if="rings.length > 1" class="flex gap-1.5 overflow-x-auto">
      <button
        v-for="g in rings"
        :key="g.ring.id"
        type="button"
        class="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold"
        :class="g.ring.id === activeRing?.ring.id ? 'border-ink bg-ink text-white' : 'border-line bg-white'"
        @click="emit('ring', g.ring.id)"
      >
        {{ g.ring.name }}<span v-if="g.ring.price" class="opacity-70"> +{{ formatPrice(g.ring.price) }}</span>
      </button>
    </div>
    <div class="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
      <button
        v-for="option in options"
        :key="option.id"
        type="button"
        class="flex w-14 shrink-0 snap-start flex-col items-center gap-1"
        :aria-pressed="option.id === activeOptionId"
        @click="emit('choose', option.id)"
      >
        <img
          :src="asset(option.iconPath)"
          alt=""
          class="size-12 rounded-full object-cover ring-offset-2 ring-offset-canvas"
          :class="option.id === activeOptionId ? 'ring-2 ring-ink' : 'shadow'"
        >
        <span class="w-full truncate text-center text-[11px] text-muted">{{ option.name }}</span>
      </button>
    </div>
  </div>
</template>
