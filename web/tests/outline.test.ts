import { describe, expect, it } from 'vitest'
import { humanize, OutlineError, parseOutline } from '../server/utils/outline'

describe('parseOutline', () => {
  it('reads the viewBox and every path with an id', () => {
    const out = parseOutline(`<?xml version="1.0"?>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1000">
        <path id="toe" d="M10 10
          L20 20Z"/>
        <path d="M0 0"/>
        <path id='heel' class="x" d='m1,2 3-4z'/>
      </svg>`)
    expect(out).toEqual({
      width: 1400,
      height: 1000,
      paths: [{ svgId: 'toe', pathData: 'M10 10 L20 20Z' }, { svgId: 'heel', pathData: 'm1,2 3-4z' }]
    })
  })

  it('falls back to width/height and skips duplicate ids', () => {
    const out = parseOutline('<svg width="300px" height="200"><path id="a" d="M0 0"/><path id="a" d="M1 1"/></svg>')
    expect(out.width).toBe(300)
    expect(out.paths).toHaveLength(1)
  })

  it('drops path data that is not plain path commands', () => {
    const out = parseOutline('<svg viewBox="0 0 10 10"><path id="ok" d="M0 0"/><path id="bad" d="M0 0&quot;/><script>"/></svg>')
    expect(out.paths.map((p) => p.svgId)).toEqual(['ok'])
  })

  it('rejects files without an svg, a size or any parts', () => {
    expect(() => parseOutline('<html></html>')).toThrow(OutlineError)
    expect(() => parseOutline('<svg><path id="a" d="M0 0"/></svg>')).toThrow(/viewBox/)
    expect(() => parseOutline('<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>')).toThrow(/id/)
  })
})

it('humanizes svg ids', () => {
  expect(humanize('front_upper')).toBe('Front Upper')
  expect(humanize('heel-logo')).toBe('Heel Logo')
})
