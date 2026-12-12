/** Thrown for a malformed outline; API routes turn it into a 400. */
export class OutlineError extends Error {}

export interface ParsedOutline {
  width: number
  height: number
  paths: { svgId: string, pathData: string }[]
}

const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(2).find((v) => v != null)

/**
 * Extract the viewBox and every <path id="..." d="..."> from a shoe outline SVG.
 * Only these values are stored; the uploaded markup itself is never served, so it can't inject anything.
 */
export function parseOutline(svg: string): ParsedOutline {
  const svgTag = /<svg\b[^>]*>/i.exec(svg)?.[0]
  if (!svgTag) throw new OutlineError('Not an SVG file')

  const viewBox = attr(svgTag, 'viewBox')?.trim().split(/[\s,]+/).map(Number)
  let width = viewBox?.[2]
  let height = viewBox?.[3]
  if (!width || !height) {
    width = Number.parseFloat(attr(svgTag, 'width') ?? '')
    height = Number.parseFloat(attr(svgTag, 'height') ?? '')
  }
  if (!width || !height) throw new OutlineError('The SVG needs a viewBox')

  const paths: ParsedOutline['paths'] = []
  const seen = new Set<string>()
  for (const [tag] of svg.matchAll(/<path\b[^>]*>/gi)) {
    const svgId = attr(tag, 'id')?.trim()
    const d = attr(tag, 'd')?.replace(/\s+/g, ' ').trim()
    if (!svgId || !d || seen.has(svgId)) continue
    if (!/^[MmLlHhVvCcSsQqTtAaZz0-9eE\s.,+-]+$/.test(d)) continue
    seen.add(svgId)
    paths.push({ svgId, pathData: d })
  }
  if (!paths.length) {
    throw new OutlineError('No <path id="..."> elements found; each part needs an id')
  }

  return { width: Math.round(width), height: Math.round(height), paths }
}

/** "front_upper" -> "Front Upper" */
export function humanize(id: string): string {
  return id
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
