import { describe, expect, it } from 'vitest'
import { area, maskToPath, traceLoops } from '../scripts/lib/trace'

const mask = (rows: string[]) => ({
  data: Uint8Array.from(rows.join('').split(''), (c) => (c === '#' ? 1 : 0)),
  width: rows[0]!.length,
  height: rows.length
})

describe('traceLoops', () => {
  it('outlines a filled square clockwise', () => {
    const m = mask(['....', '.##.', '.##.', '....'])
    const loops = traceLoops(m.data, m.width, m.height)
    expect(loops).toHaveLength(1)
    expect(area(loops[0]!)).toBe(4)
  })

  it('winds a hole the other way, so it stays open', () => {
    const m = mask(['###', '#.#', '###'])
    const areas = traceLoops(m.data, m.width, m.height).map(area).sort((a, b) => a - b)
    expect(areas).toEqual([-1, 9])
  })

  it('handles shapes that only touch at a corner', () => {
    const m = mask(['#.', '.#'])
    const areas = traceLoops(m.data, m.width, m.height).map(area)
    expect(areas.reduce((a, b) => a + b, 0)).toBe(2)
  })
})

describe('maskToPath', () => {
  it('simplifies a rectangle to its four corners, offset', () => {
    const m = mask(['......', '.####.', '.####.', '......'])
    expect(maskToPath(m.data, m.width, m.height, { minArea: 1, offset: [10, 20] })).toBe('M11,21L15,21L15,23L11,23Z')
  })

  it('drops specks smaller than minArea', () => {
    const m = mask(['#....', '.....', '..###', '..###', '..###'])
    expect(maskToPath(m.data, m.width, m.height, { minArea: 4 })).toBe('M2,2L5,2L5,5L2,5Z')
  })
})
