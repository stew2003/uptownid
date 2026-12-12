<script setup lang="ts">
import type { ShoeCatalog } from '~~/shared/types'
import { decodeDesign } from '~~/shared/design'

/**
 * The lab, laid out like the original: everything is positioned around the shoe's
 * centre and sized from one `scale`, so the whole composition shrinks to fit the window.
 * Click a part to bring up its materials in a ring; the chevrons switch rings.
 */
const props = defineProps<{ catalog: ShoeCatalog }>()

const route = useRoute()
const router = useRouter()

const catalog = toRef(props, 'catalog')
const d = useDesigner(catalog, decodeDesign(route.query.d))

// --- sizing: the original's formula, designed around an 800 x 1000 window
const scale = ref(3 / 4)
const top = ref(50)
function fit() {
  const w = window.innerWidth
  const h = window.innerHeight
  if (w >= 800 && h >= 1000) {
    scale.value = 3 / 4
    top.value = 50
    return
  }
  scale.value = Math.min((3 / 4) * (w / 800), (3 / 4) * (h / 1000))
  top.value = Math.max(50 + (800 - w) / 150, 50 + (1000 - h) / 50)
}
onMounted(() => {
  fit()
  window.addEventListener('resize', fit)
})
onBeforeUnmount(() => window.removeEventListener('resize', fit))

/** Centre something on the shoe, then shift it by (dx, dy) scaled pixels. */
const around = (dx = 0, dy = 0) => ({
  top: `${top.value}%`,
  transform: `translate(-50%, -50%) translate(${dx * scale.value}px, ${dy * scale.value}px)`
})

// The ring and the buttons appear once a part has been clicked
const started = ref(false)
/** Back to just the shoe: no part selected, no ring. */
function deselect() {
  d.selectPart(null)
  started.value = false
}
// Clicking anywhere that isn't a part, an icon or a button deselects
function onBackgroundClick(e: MouseEvent) {
  if (e.target instanceof Element && e.target.closest('button, a, path[role="button"], dialog')) return
  deselect()
}

function selectPart(partId: number) {
  d.selectPart(partId)
  started.value = true
}

// --- keep the design in the URL so it can be shared or bookmarked
let urlTimer: ReturnType<typeof setTimeout> | undefined
watch(d.encoded, (encoded) => {
  clearTimeout(urlTimer)
  urlTimer = setTimeout(() => {
    const query = { ...route.query, shoe: String(catalog.value.shoe.id), d: d.isDefault.value ? undefined : encoded }
    router.replace({ query, hash: route.hash })
  }, 250)
})
onBeforeUnmount(() => clearTimeout(urlTimer))

function onKey(e: KeyboardEvent) {
  if (e.target instanceof HTMLElement && e.target.closest('input, textarea, dialog')) return
  if (e.key === 'Escape') deselect()
  if (d.activePart.value && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault()
    d.cycleRing(e.key === 'ArrowUp' ? -1 : 1)
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

// --- checkout: painted rubber soles wear off, so double-check first (as the original did)
const soleWarning = ref(false)
const cartLink = computed(() => ({ path: '/cart', query: { shoe: catalog.value.shoe.id, d: d.encoded.value } }))
function checkout() {
  const sole = catalog.value.parts.find((p) => p.svgId === 'sole')
  if (sole && d.selection.value.get(sole.id) !== sole.defaultVariantId) soleWarning.value = true
  else navigateTo(cartLink.value)
}

const saveOpen = ref(false)
const variantIds = computed(() => d.chosen.value.map((v) => v.id))
</script>

<template>
  <div class="absolute inset-0 overflow-hidden" @click="onBackgroundClick">
    <div class="absolute left-1/2" :style="{ ...around(), width: `${600 * scale}px` }">
      <DesignStage
        :shoe="catalog.shoe"
        :parts="catalog.parts"
        :layers="d.layers.value"
        :active-part-id="d.activePartId.value"
        interactive
        @select="selectPart"
      />
    </div>

    <template v-if="started && d.activeRing.value">
      <!-- ring switcher: up on the left, down on the right -->
      <template v-if="d.ringsForActivePart.value.length > 1">
        <button
          type="button"
          class="absolute left-1/2 text-black/55 hover:text-black/80"
          :style="around(-470)"
          aria-label="Previous materials"
          @click="d.cycleRing(-1)"
        >
          <svg viewBox="0 0 24 24" :style="{ width: `${80 * scale}px` }" fill="currentColor"><path d="M7.41 18.41 6 17l6-6 6 6-1.41 1.41L12 14.83l-4.59 3.58m0-6L6 11l6-6 6 6-1.41 1.41L12 8.83l-4.59 3.58Z" /></svg>
        </button>
        <button
          type="button"
          class="absolute left-1/2 text-black/55 hover:text-black/80"
          :style="around(470)"
          aria-label="Next materials"
          @click="d.cycleRing(1)"
        >
          <svg viewBox="0 0 24 24" :style="{ width: `${80 * scale}px` }" fill="currentColor"><path d="M16.59 5.59 18 7l-6 6-6-6 1.41-1.41L12 10.17l4.59-4.58m0 6L18 13l-6 6-6-6 1.41-1.41L12 16.17l4.59-4.58Z" /></svg>
        </button>
      </template>

      <OptionRing
        :key="d.activeRing.value.ring.id"
        :options="d.activeRing.value.options"
        :active-option-id="d.activeOptionId.value"
        :scale="scale"
        :top="top"
        class="text-body"
        @choose="d.choose"
      />

      <button
        type="button"
        class="absolute left-1/2 flex items-center font-display whitespace-nowrap text-soft transition-colors hover:text-go"
        :style="around(0, 470)"
        @click="checkout"
      >
        <span :style="{ fontSize: `${60 * scale}px` }">$</span>
        <span class="ml-[3px]" :style="{ fontSize: `${50 * scale}px` }">checkout</span>
      </button>

      <button
        type="button"
        class="absolute left-1/2 flex items-center font-display whitespace-nowrap text-soft transition-colors hover:text-cyan"
        :style="around(0, 530)"
        @click="saveOpen = true"
      >
        <svg viewBox="0 0 24 24" class="mt-[5px] mr-0.5" :style="{ width: `${50 * scale}px` }" fill="currentColor" aria-hidden="true">
          <path d="M5 20h14v-2H5v2Zm7-3 6-6-1.41-1.41L13 13.17V3h-2v10.17L7.41 9.59 6 11l6 6Z" />
        </svg>
        <span :style="{ fontSize: `${50 * scale}px` }">save design</span>
      </button>
    </template>

    <AppDialog v-model:open="soleWarning" title="Are you sure you want to checkout?">
      <p class="border-y border-line py-5 text-sm text-answer">
        Rubber soles are the only part of the shoe we do not recommend painting. The finish will come off with repeated wear.
      </p>
      <div class="mt-3 flex justify-between text-sm font-semibold tracking-wider uppercase">
        <button type="button" class="px-3 py-2 uppercase text-red-600 hover:bg-red-50" @click="soleWarning = false">No</button>
        <NuxtLink :to="cartLink" class="px-3 py-2 uppercase text-green-600 hover:bg-green-50">Yes</NuxtLink>
      </div>
    </AppDialog>

    <SaveDesignDialog
      v-model:open="saveOpen"
      :shoe-id="catalog.shoe.id"
      :variant-ids="variantIds"
      :encoded="d.encoded.value"
    />
  </div>
</template>
