<script setup lang="ts">
import type { Option } from '~~/shared/types'

/**
 * Material icons spaced evenly on a circle around the shoe, starting at 12 o'clock,
 * with the name fading in beside an icon on hover. Same geometry as the original.
 */
const props = defineProps<{
  options: Option[]
  activeOptionId: number | null
  scale: number
  top: number
}>()
const emit = defineEmits<{ choose: [optionId: number] }>()

const asset = useAssetUrl()
const RADIUS = 380
const ICON = 50
const hovered = ref<number | null>(null)

const items = computed(() => props.options.map((option, i) => {
  const angle = i * ((2 * Math.PI) / props.options.length) - Math.PI / 2
  const x = Math.round(RADIUS * props.scale * Math.cos(angle))
  const y = Math.round(RADIUS * props.scale * Math.sin(angle))
  return { option, x, y }
}))

const at = (x: number, y: number) => ({
  top: `${props.top}%`,
  transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`
})

// Push the label outward, away from the shoe, so it never covers the icon
function labelStyle(x: number, y: number) {
  const angle = Math.abs(Math.atan(x / y))
  const down = (y < 0 ? 1 : -1) * Math.cos(angle)
  const side = (x < 0 ? 1 : -1) * Math.sin(angle)
  const size = ICON * props.scale
  const alignX = -Math.sign(x) * (Math.abs(x) < 20 ? 0 : 1) * 50
  return {
    top: `${props.top}%`,
    fontSize: `${20 * props.scale}px`,
    transform: `translate(-50%, -50%) translate(${x}px, ${y}px) translate(calc(${alignX}% + ${side * size}px), calc(${Math.sign(y) * 50}% + ${down * size}px))`
  }
}
</script>

<template>
  <div>
    <template v-for="{ option, x, y } in items" :key="option.id">
      <button
        type="button"
        class="absolute left-1/2 rounded-full"
        :style="{ ...at(x, y), width: `${ICON * scale}px` }"
        :aria-label="option.name"
        :aria-pressed="option.id === activeOptionId"
        @click="emit('choose', option.id)"
        @mouseenter="hovered = option.id"
        @mouseleave="hovered = null"
        @focus="hovered = option.id"
        @blur="hovered = null"
      >
        <img
          :src="asset(option.iconPath)"
          alt=""
          class="w-full transition-[filter]"
          :class="option.id === activeOptionId || hovered === option.id ? 'icon-lit' : ''"
        >
      </button>
      <Transition
        enter-active-class="transition-opacity duration-500"
        leave-active-class="transition-opacity duration-500"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <div
          v-show="hovered === option.id"
          class="pointer-events-none absolute left-1/2 font-display leading-none whitespace-nowrap"
          :style="labelStyle(x, y)"
        >
          {{ option.name }}
        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped>
.icon-lit {
  filter: drop-shadow(0 0 5px rgba(0, 0, 0, 0.3));
}
</style>
