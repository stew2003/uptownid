import type { Part, Placement, Shoe, ShoeCatalog, Variant } from './types'

/** One layer to draw, in shoe viewBox units. Drawn in array order (first = bottom). */
export interface Layer extends Placement {
  key: string
  opacity: number
  partId?: number
}

/** Shadow under everything, one image per part (in part order), watermark on top. */
export function designLayers(shoe: Shoe, parts: Part[], chosen: Variant[]): Layer[] {
  const layers: Layer[] = []
  if (shoe.shadow) layers.push({ key: 'shadow', ...shoe.shadow, opacity: 1 })

  const byPart = new Map(chosen.map((v) => [v.partId, v]))
  for (const part of [...parts].sort((a, b) => a.position - b.position)) {
    const v = byPart.get(part.id)
    if (!v) continue
    layers.push({
      key: `variant-${v.id}`,
      partId: part.id,
      path: v.imagePath,
      x: v.x,
      y: v.y,
      width: v.width,
      opacity: 1
    })
  }

  if (shoe.watermark) layers.push({ key: 'watermark', ...shoe.watermark, opacity: 0.5 })
  return layers
}

/** The default variant for every part, i.e. what a fresh design looks like. */
export function defaultSelection(catalog: ShoeCatalog): Map<number, number> {
  const selection = new Map<number, number>()
  for (const part of catalog.parts) {
    const fallback = catalog.variants.find((v) => v.partId === part.id)
    const id = part.defaultVariantId ?? fallback?.id
    if (id != null) selection.set(part.id, id)
  }
  return selection
}

export type SelectionResult =
  | { ok: true, variants: Variant[] }
  | { ok: false, error: string }

/** A design is valid when it picks exactly one variant for every part of the shoe. */
export function resolveSelection(catalog: ShoeCatalog, variantIds: number[]): SelectionResult {
  const byId = new Map(catalog.variants.map((v) => [v.id, v]))
  const chosen = new Map<number, Variant>()

  for (const id of variantIds) {
    const v = byId.get(id)
    if (!v) return { ok: false, error: `Variant ${id} is not part of this shoe.` }
    if (chosen.has(v.partId)) return { ok: false, error: 'Each part can only have one material.' }
    chosen.set(v.partId, v)
  }
  for (const part of catalog.parts) {
    if (!chosen.has(part.id)) return { ok: false, error: `Missing a material for ${part.name}.` }
  }
  return { ok: true, variants: [...chosen.values()] }
}

// Designs are shared as a compact list of variant ids in the URL: ?d=1z.2a.3b
export function encodeDesign(variantIds: number[]): string {
  return [...variantIds].sort((a, b) => a - b).map((id) => id.toString(36)).join('.')
}

export function decodeDesign(value: unknown): number[] {
  if (typeof value !== 'string' || !value) return []
  return value
    .split('.')
    .map((s) => Number.parseInt(s, 36))
    .filter((n) => Number.isSafeInteger(n) && n > 0)
}

/** What still needs doing before a shoe can be published. Empty = ready. */
export function setupProblems(catalog: ShoeCatalog): string[] {
  const problems: string[] = []
  if (!catalog.shoe.width) problems.push('upload an outline SVG')
  if (!catalog.shoe.previewPath) problems.push('add a preview image')
  if (catalog.shoe.width && !catalog.parts.length) problems.push('the outline has no parts')
  for (const part of catalog.parts) {
    if (!catalog.variants.some((v) => v.partId === part.id)) problems.push(`${part.name} has no images`)
    else if (part.defaultVariantId == null) problems.push(`${part.name} needs a default material`)
  }
  return problems
}
