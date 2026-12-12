import { createCanvas, loadImage, type Image } from '@napi-rs/canvas'
import { designLayers } from '../../shared/design'
import type { Part, Shoe, Variant } from '../../shared/types'

const OUTPUT_WIDTH = 1600
const OUTPUT_HEIGHT = 1000
const SHOE_FRACTION = 0.86 // share of the output width the shoe fills
const BACKGROUND = '#f6f6f6'

// Decoded images survive between requests on a warm server instance.
const cache = new Map<string, Promise<Image>>()
const CACHE_LIMIT = 300

function getImage(event: Parameters<typeof loadAsset>[0], key: string): Promise<Image> {
  let img = cache.get(key)
  if (!img) {
    img = loadAsset(event, key).then((buf) => loadImage(buf))
    img.catch(() => cache.delete(key))
    if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!)
    cache.set(key, img)
  }
  return img
}

/** Draw a design to a PNG. Uses the same layer list as the editor, so they always match. */
export async function renderDesign(
  event: Parameters<typeof loadAsset>[0],
  shoe: Shoe,
  parts: Part[],
  chosen: Variant[]
): Promise<Buffer> {
  if (!shoe.width || !shoe.height) {
    throw createError({ statusCode: 409, message: 'This shoe has no outline yet' })
  }

  const layers = designLayers(shoe, parts, chosen)
  const images = await Promise.all(layers.map((l) => getImage(event, l.path)))

  const canvas = createCanvas(OUTPUT_WIDTH, OUTPUT_HEIGHT)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = BACKGROUND
  ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT)

  // map shoe viewBox units onto the output, centered
  const scale = Math.min(
    (OUTPUT_WIDTH * SHOE_FRACTION) / shoe.width,
    (OUTPUT_HEIGHT * SHOE_FRACTION) / shoe.height
  )
  const offsetX = (OUTPUT_WIDTH - shoe.width * scale) / 2
  const offsetY = (OUTPUT_HEIGHT - shoe.height * scale) / 2

  layers.forEach((layer, i) => {
    const img = images[i]!
    const w = layer.width * scale
    const h = w * (img.height / img.width)
    ctx.globalAlpha = layer.opacity
    ctx.drawImage(img, offsetX + layer.x * scale, offsetY + layer.y * scale, w, h)
  })
  ctx.globalAlpha = 1

  return canvas.encode('png')
}
