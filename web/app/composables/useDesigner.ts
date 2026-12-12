import type { Option, Ring, ShoeCatalog, Variant } from '~~/shared/types'
import { defaultSelection, designLayers, encodeDesign } from '~~/shared/design'
import { quoteDesign } from '~~/shared/pricing'

/**
 * Editor state for one shoe: which material each part uses, which part is being
 * edited, and everything derived from that. Choosing a material never hits the network.
 */
export function useDesigner(catalog: Ref<ShoeCatalog>, initialVariantIds: number[] = []) {
  const selection = ref(new Map<number, number>()) // partId -> variantId
  const activePartId = ref<number | null>(null)
  const activeRingId = ref<number | null>(null)

  const variantById = computed(() => new Map(catalog.value.variants.map((v) => [v.id, v])))
  const optionById = computed(() => new Map(catalog.value.options.map((o) => [o.id, o])))
  const ringById = computed(() => new Map(catalog.value.rings.map((r) => [r.id, r])))
  const variantsByPart = computed(() => {
    const map = new Map<number, Variant[]>()
    for (const v of catalog.value.variants) map.set(v.partId, [...(map.get(v.partId) ?? []), v])
    return map
  })

  function load(variantIds: number[]) {
    const next = defaultSelection(catalog.value)
    for (const id of variantIds) {
      const v = variantById.value.get(id)
      if (v) next.set(v.partId, v.id)
    }
    selection.value = next
  }
  load(initialVariantIds)
  watch(() => catalog.value.shoe.id, () => {
    load([])
    activePartId.value = null
  })

  const chosen = computed(() =>
    catalog.value.parts
      .map((p) => variantById.value.get(selection.value.get(p.id) ?? -1))
      .filter((v): v is Variant => !!v)
  )
  const layers = computed(() => designLayers(catalog.value.shoe, catalog.value.parts, chosen.value))
  const encoded = computed(() => encodeDesign(chosen.value.map((v) => v.id)))

  const activePart = computed(() => catalog.value.parts.find((p) => p.id === activePartId.value) ?? null)
  const activeOptionId = computed(() => {
    const id = activePartId.value == null ? undefined : selection.value.get(activePartId.value)
    return id == null ? null : (variantById.value.get(id)?.optionId ?? null)
  })

  /** Options this part comes in, grouped by ring, in display order. */
  const ringsForActivePart = computed<{ ring: Ring, options: Option[] }[]>(() => {
    if (activePartId.value == null) return []
    const optionIds = new Set((variantsByPart.value.get(activePartId.value) ?? []).map((v) => v.optionId))
    return catalog.value.rings
      .map((ring) => ({
        ring,
        options: catalog.value.options.filter((o) => o.ringId === ring.id && optionIds.has(o.id))
      }))
      .filter((g) => g.options.length)
  })
  const activeRing = computed(
    () => ringsForActivePart.value.find((g) => g.ring.id === activeRingId.value) ?? ringsForActivePart.value[0] ?? null
  )

  function selectPart(partId: number | null) {
    activePartId.value = partId
    // open the ring that holds the part's current material
    const optionId = activeOptionId.value
    activeRingId.value = optionId == null ? null : (optionById.value.get(optionId)?.ringId ?? null)
  }

  function choose(optionId: number) {
    if (activePartId.value == null) return
    const v = variantsByPart.value.get(activePartId.value)?.find((x) => x.optionId === optionId)
    if (!v) return
    const next = new Map(selection.value)
    next.set(v.partId, v.id)
    selection.value = next
  }

  /** Apply one material to every part that comes in it. */
  function chooseEverywhere(optionId: number) {
    const next = new Map(selection.value)
    for (const v of catalog.value.variants) if (v.optionId === optionId) next.set(v.partId, v.id)
    selection.value = next
  }

  function selectRing(ringId: number) {
    activeRingId.value = ringId
  }

  function cycleRing(step: 1 | -1) {
    const groups = ringsForActivePart.value
    if (groups.length < 2) return
    const i = groups.findIndex((g) => g.ring.id === activeRing.value?.ring.id)
    activeRingId.value = groups[(i + step + groups.length) % groups.length]!.ring.id
  }

  const price = computed(() => {
    const ringPrice = new Map(catalog.value.rings.map((r) => [r.id, r.price]))
    const ringPriceByOption = new Map(catalog.value.options.map((o) => [o.id, ringPrice.get(o.ringId) ?? 0]))
    const defaults = new Set(catalog.value.parts.map((p) => p.defaultVariantId).filter((id): id is number => id != null))
    return quoteDesign(catalog.value.shoe.basePrice, chosen.value, defaults, ringPriceByOption, {
      localPickup: true,
      supplyingShoes: false
    }).subtotal
  })

  const isDefault = computed(() => {
    const defaults = defaultSelection(catalog.value)
    return [...defaults].every(([partId, id]) => selection.value.get(partId) === id)
  })

  return {
    selection,
    chosen,
    layers,
    encoded,
    price,
    isDefault,
    activePart,
    activePartId,
    activeOptionId,
    activeRing,
    ringsForActivePart,
    optionById,
    ringById,
    selectPart,
    choose,
    chooseEverywhere,
    selectRing,
    cycleRing,
    load,
    reset: () => load([])
  }
}

export type Designer = ReturnType<typeof useDesigner>
