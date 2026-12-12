<script setup lang="ts">
import type { ShoeCatalog } from '~~/shared/types'
import { decodeDesign } from '~~/shared/design'
import { formatPrice } from '~~/shared/pricing'

const props = defineProps<{ catalog: ShoeCatalog }>()

const route = useRoute()
const router = useRouter()
const toast = useToast()

const catalog = toRef(props, 'catalog')
const d = useDesigner(catalog, decodeDesign(route.query.d))

// Keep the design in the URL so it can be shared or bookmarked
let urlTimer: ReturnType<typeof setTimeout> | undefined
watch(d.encoded, (encoded) => {
  clearTimeout(urlTimer)
  urlTimer = setTimeout(() => {
    const query = { ...route.query, shoe: String(catalog.value.shoe.id), d: d.isDefault.value ? undefined : encoded }
    router.replace({ query, hash: route.hash })
  }, 250)
})
onBeforeUnmount(() => clearTimeout(urlTimer))

const saveOpen = ref(false)
const variantIds = computed(() => d.chosen.value.map((v) => v.id))

async function share() {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title: 'My UptownID design', url })
    else {
      await navigator.clipboard.writeText(url)
      toast.show('Link copied', 'success')
    }
  } catch {
    // share sheet dismissed
  }
}

function onKey(e: KeyboardEvent) {
  if (e.target instanceof HTMLElement && e.target.closest('input, textarea, dialog')) return
  if (e.key === 'Escape') d.selectPart(null)
  if (d.activePart.value && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault()
    d.cycleRing(e.key === 'ArrowUp' ? -1 : 1)
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <!-- Stage: the shoe, with material icons around it on wide screens -->
    <div class="relative mx-auto md:aspect-[5/4] md:max-w-[min(100%,calc((100dvh-10rem)*1.25))]">
      <div class="md:absolute md:top-1/2 md:left-1/2 md:w-[72%] md:-translate-x-1/2 md:-translate-y-1/2">
        <DesignStage
          :shoe="catalog.shoe"
          :parts="catalog.parts"
          :layers="d.layers.value"
          :active-part-id="d.activePartId.value"
          interactive
          @select="d.selectPart"
        />
      </div>

      <div class="hidden md:block">
        <OptionPicker
          v-if="d.activeRing.value"
          layout="ring"
          :rings="d.ringsForActivePart.value"
          :active-ring="d.activeRing.value"
          :active-option-id="d.activeOptionId.value"
          @choose="d.choose"
        />
        <!-- ring switcher + part name, centered under the shoe -->
        <div class="absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-1 text-center">
          <template v-if="d.activePart.value">
            <p class="text-xs font-semibold tracking-widest text-muted uppercase">{{ d.activePart.value.name }}</p>
            <div v-if="d.activeRing.value" class="flex items-center gap-2">
              <button
                v-if="d.ringsForActivePart.value.length > 1"
                type="button"
                class="rounded-full p-1 hover:bg-white"
                aria-label="Previous material group"
                @click="d.cycleRing(-1)"
              >
                <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <span class="font-display text-2xl">
                {{ d.activeRing.value.ring.name }}
                <span v-if="d.activeRing.value.ring.price" class="text-base text-muted">+{{ formatPrice(d.activeRing.value.ring.price) }}</span>
              </span>
              <button
                v-if="d.ringsForActivePart.value.length > 1"
                type="button"
                class="rounded-full p-1 hover:bg-white"
                aria-label="Next material group"
                @click="d.cycleRing(1)"
              >
                <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </div>
          </template>
          <p v-else class="text-sm text-muted">Click any part of the shoe to customize it</p>
        </div>
      </div>
    </div>

    <!-- Mobile controls -->
    <div class="mt-4 md:hidden">
      <p v-if="!d.activePart.value" class="text-center text-sm text-muted">Tap any part of the shoe to customize it</p>
      <template v-else>
        <p class="mb-2 text-xs font-semibold tracking-widest text-muted uppercase">{{ d.activePart.value.name }}</p>
        <OptionPicker
          layout="strip"
          :rings="d.ringsForActivePart.value"
          :active-ring="d.activeRing.value"
          :active-option-id="d.activeOptionId.value"
          @choose="d.choose"
          @ring="d.selectRing"
        />
      </template>
    </div>

    <!-- Part chips: an accessible alternative to clicking the shoe, and easier for tiny parts -->
    <div class="mt-6 flex flex-wrap justify-center gap-1.5">
      <button
        v-for="part in catalog.parts"
        :key="part.id"
        type="button"
        class="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
        :class="part.id === d.activePartId.value ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'"
        :aria-pressed="part.id === d.activePartId.value"
        @click="d.selectPart(part.id === d.activePartId.value ? null : part.id)"
      >
        {{ part.name }}
      </button>
    </div>

    <!-- Actions -->
    <div class="card mt-6 flex flex-col items-center gap-4 p-4 sm:flex-row">
      <div class="text-center sm:text-left">
        <p class="text-xs font-semibold tracking-widest text-muted uppercase">{{ catalog.shoe.name }}</p>
        <p class="font-display text-3xl">{{ formatPrice(d.price.value) }}</p>
      </div>
      <div class="flex flex-wrap justify-center gap-2 sm:ml-auto">
        <button v-if="!d.isDefault.value" type="button" class="btn-ghost" @click="d.reset()">Reset</button>
        <button type="button" class="btn-ghost" @click="share">Share</button>
        <a :href="designImageUrl(catalog.shoe.id, d.encoded.value, true)" class="btn-ghost" download>Download</a>
        <button type="button" class="btn-ghost" @click="saveOpen = true">Save to gallery</button>
        <NuxtLink :to="{ path: '/summary', query: { shoe: catalog.shoe.id, d: d.encoded.value } }" class="btn-primary">
          Order summary
        </NuxtLink>
      </div>
    </div>

    <SaveDesignDialog
      v-model:open="saveOpen"
      :shoe-id="catalog.shoe.id"
      :variant-ids="variantIds"
      :encoded="d.encoded.value"
    />
  </div>
</template>
