import { describe, expect, it } from 'vitest'
import { decodeDesign, defaultSelection, designLayers, encodeDesign, resolveSelection, setupProblems } from '../shared/design'
import type { ShoeCatalog } from '../shared/types'

function catalog(): ShoeCatalog {
  const variant = (id: number, partId: number, optionId: number) =>
    ({ id, partId, optionId, imagePath: `v${id}.png`, x: id, y: 0, width: 100, price: 0 })
  return {
    shoe: {
      id: 1, name: 'Shoe', basePrice: 100_00, width: 1400, height: 1000, previewPath: 'p.png',
      shadow: { path: 's.png', x: 0, y: 900, width: 1400 }, watermark: { path: 'w.png', x: 0, y: 0, width: 200 }, published: true
    },
    parts: [
      { id: 2, shoeId: 1, svgId: 'top', pathData: 'M0 0', name: 'Top', position: 1, defaultVariantId: 21 },
      { id: 1, shoeId: 1, svgId: 'sole', pathData: 'M0 0', name: 'Sole', position: 0, defaultVariantId: null }
    ],
    variants: [variant(10, 1, 1), variant(11, 1, 2), variant(20, 2, 1), variant(21, 2, 2)],
    options: [],
    rings: []
  }
}

describe('design encoding', () => {
  it('round-trips and is order independent', () => {
    expect(encodeDesign([36, 1, 10])).toBe('1.a.10')
    expect(decodeDesign(encodeDesign([36, 1, 10]))).toEqual([1, 10, 36])
    expect(encodeDesign([2, 1])).toBe(encodeDesign([1, 2]))
  })

  it('ignores junk', () => {
    expect(decodeDesign('a..!!.-3.zz')).toEqual([10, 1295])
    expect(decodeDesign(undefined)).toEqual([])
    expect(decodeDesign(['1'])).toEqual([])
  })
})

describe('selection', () => {
  it('uses each part default, falling back to its first variant', () => {
    expect(defaultSelection(catalog())).toEqual(new Map([[2, 21], [1, 10]]))
  })

  it('requires exactly one variant per part from this shoe', () => {
    const c = catalog()
    expect(resolveSelection(c, [10, 21]).ok).toBe(true)
    expect(resolveSelection(c, [10])).toMatchObject({ ok: false, error: expect.stringContaining('Top') })
    expect(resolveSelection(c, [10, 11, 21])).toMatchObject({ ok: false })
    expect(resolveSelection(c, [10, 21, 999])).toMatchObject({ ok: false })
  })
})

describe('designLayers', () => {
  it('draws shadow, then parts by position, then the watermark at half opacity', () => {
    const c = catalog()
    const layers = designLayers(c.shoe, c.parts, c.variants.filter((v) => v.id === 10 || v.id === 21))
    expect(layers.map((l) => l.key)).toEqual(['shadow', 'variant-10', 'variant-21', 'watermark'])
    expect(layers.at(-1)!.opacity).toBe(0.5)
  })
})

describe('setupProblems', () => {
  it('is empty for a complete shoe except for missing defaults', () => {
    expect(setupProblems(catalog())).toEqual(['Sole needs a default material'])
  })

  it('reports missing outline and preview', () => {
    const c = catalog()
    c.shoe.width = 0
    c.shoe.previewPath = null
    c.parts = []
    expect(setupProblems(c)).toEqual(['upload an outline SVG', 'add a preview image'])
  })
})
