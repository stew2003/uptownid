/**
 * Seed a demo catalog from the original artwork in ../images.
 *
 *   npm run db:seed            # add the demo shoe if the database is empty
 *   npm run db:seed -- --reset # wipe all catalog data first
 *
 * Placements are recovered from the outline SVG: each part image sits at its
 * path's bounding box (the original art is drawn 1:1 in the SVG's coordinates).
 * Uploads go to the bucket configured by NUXT_S3_* or, if unset, to .data/uploads.
 */
import { readdirSync, readFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { eq } from 'drizzle-orm'
import { svgPathBbox } from 'svg-path-bbox'
import * as t from '../server/db/schema'
import { parseOutline, humanize } from '../server/utils/outline'
import { createLocalStorage, createS3Storage } from '../server/lib/storage-drivers'

const ART = join(import.meta.dirname, '..', '..', 'images')
const reset = process.argv.includes('--reset')

const client = createClient({
  url: process.env.NUXT_DB_URL || 'file:.data/uptownid.db',
  authToken: process.env.NUXT_DB_AUTH_TOKEN || undefined
})
await client.execute('PRAGMA foreign_keys = ON')
const db = drizzle(client, { schema: t })

const storage = process.env.NUXT_S3_ENDPOINT
  ? createS3Storage({
      endpoint: process.env.NUXT_S3_ENDPOINT,
      region: process.env.NUXT_S3_REGION || 'auto',
      bucket: process.env.NUXT_S3_BUCKET!,
      accessKeyId: process.env.NUXT_S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.NUXT_S3_SECRET_ACCESS_KEY!
    })
  : createLocalStorage()

async function upload(file: string, folder: string): Promise<string> {
  const key = `${folder}/${randomUUID()}.png`
  await storage.put(key, readFileSync(file), 'image/png')
  return key
}

/** PNG width/height straight from the IHDR header. */
function pngSize(file: string) {
  const buf = readFileSync(file)
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

// ---------------------------------------------------------------- catalog definition

const RINGS: { name: string, price: number, options: string[] }[] = [
  {
    name: 'Solids',
    price: 0,
    options: ['white', 'black', 'grey', 'red', 'orange', 'yellow', 'slime', 'green', 'mint',
      'turq', 'babyblue', 'blue', 'purple', 'pink', 'babypink']
  },
  { name: 'Exotics', price: 40_00, options: ['python', 'gator', 'bison'] },
  { name: 'Designer', price: 60_00, options: ['gucci', 'louis', 'bape', 'bluebape', 'pinkbape'] }
]

const OPTION_NAMES: Record<string, string> = {
  babyblue: 'Baby Blue',
  babypink: 'Baby Pink',
  turq: 'Turquoise',
  bluebape: 'Blue Bape',
  pinkbape: 'Pink Bape',
  louis: 'Louis'
}

// image file name (minus the color suffix) -> outline path id
const FILE_TO_PART: Record<string, string> = {
  backupper: 'back_upper',
  frontupper: 'front_upper',
  midupper: 'mid_upper',
  heel: 'heel',
  heellogo: 'heel_logo',
  laceholder: 'lace_holder',
  laces: 'laces',
  liner: 'liner',
  swoosh: 'swoosh',
  toe: 'toe',
  tongue: 'tongue',
  sole: 'sole'
}

// bottom -> top
const DRAW_ORDER = ['liner', 'tongue', 'heel', 'back_upper', 'mid_upper', 'front_upper', 'toe',
  'lace_holder', 'laces', 'swoosh', 'heel_logo', 'sole']

/** Variant price per part, in cents (the original prices were lost with the old database). */
const PART_PRICE = 5_00

// ---------------------------------------------------------------- seed

const existing = await db.select({ id: t.shoes.id }).from(t.shoes)
if (existing.length && !reset) {
  console.log('Catalog already has data; run with --reset to replace it.')
  process.exit(0)
}
if (reset) {
  for (const table of [t.galleryEntries, t.variants, t.parts, t.shoes, t.options, t.rings, t.shopItems]) {
    await db.delete(table)
  }
  // Local uploads can simply be wiped. Files in a bucket are left alone: delete them there if you need to.
  if (!process.env.NUXT_S3_ENDPOINT) rmSync(join('.data', 'uploads'), { recursive: true, force: true })
}

const outline = parseOutline(readFileSync(join(ART, 'full.svg'), 'utf8'))
const bbox = new Map(outline.paths.map((p) => [p.svgId, svgPathBbox(p.pathData)]))

const [shoe] = await db
  .insert(t.shoes)
  .values({
    name: 'Air Force 1 Low',
    basePrice: 150_00,
    width: outline.width,
    height: outline.height,
    previewPath: await upload(join(ART, 'whitepreview.png'), 'shoes/preview'),
    published: true
  })
  .returning()

// shadow: centered under the sole, a little wider than it
const sole = bbox.get('sole')!
const shadowFile = join(ART, 'shadow.png')
const shadowSize = pngSize(shadowFile)
const shadowWidth = Math.round((sole[2] - sole[0]) * 1.04)
await db
  .update(t.shoes)
  .set({
    shadow: {
      path: await upload(shadowFile, 'shoes/shadow'),
      x: Math.round((sole[0] + sole[2]) / 2 - shadowWidth / 2),
      y: Math.round(sole[3] - (shadowWidth * shadowSize.height) / shadowSize.width / 2),
      width: shadowWidth
    }
  })
  .where(eq(t.shoes.id, shoe!.id))

const partIds = new Map<string, number>()
for (const p of outline.paths) {
  const [part] = await db
    .insert(t.parts)
    .values({
      shoeId: shoe!.id,
      svgId: p.svgId,
      pathData: p.pathData,
      name: humanize(p.svgId),
      position: Math.max(0, DRAW_ORDER.indexOf(p.svgId))
    })
    .returning()
  partIds.set(p.svgId, part!.id)
}

let variantCount = 0
const variantFor = new Map<string, number>() // `${svgId}:${option}` -> variant id

for (const [ringIndex, ring] of RINGS.entries()) {
  const [ringRow] = await db
    .insert(t.rings)
    .values({ name: ring.name, price: ring.price, position: ringIndex })
    .returning()

  for (const [optionIndex, key] of ring.options.entries()) {
    const iconFile = join(ART, 'icons', `${key === 'black' ? 'blacck' : key}.png`)
    const [option] = await db
      .insert(t.options)
      .values({
        ringId: ringRow!.id,
        name: OPTION_NAMES[key] ?? humanize(key),
        iconPath: existsSync(iconFile) ? await upload(iconFile, 'options') : null,
        position: optionIndex
      })
      .returning()

    for (const file of readdirSync(join(ART, key)).filter((f) => f.endsWith('.png'))) {
      let base = file.replace(/\.png$/, '')
      if (base.endsWith(key) && base !== key) base = base.slice(0, -key.length) // "toewhite" -> "toe"
      const svgId = base === key ? (pngSize(join(ART, key, file)).width > 1200 ? 'sole' : null) : FILE_TO_PART[base]
      const partId = svgId ? partIds.get(svgId) : undefined
      if (!svgId || !partId) continue // one-off art that doesn't map to a single part

      // Most art is a cropped piece drawn 1:1 in outline units, anchored at its part's
      // top-left corner. Some (e.g. white) is a full-canvas overlay the size of the viewBox.
      const size = pngSize(join(ART, key, file))
      const fullCanvas = size.width === outline.width && size.height === outline.height
      const [x0, y0] = fullCanvas ? [0, 0] : bbox.get(svgId)!
      const { width } = size
      const [variant] = await db
        .insert(t.variants)
        .values({
          partId,
          optionId: option!.id,
          imagePath: await upload(join(ART, key, file), `variants/${svgId}`),
          x: Math.round(x0),
          y: Math.round(y0),
          width,
          price: PART_PRICE
        })
        .returning()
      variantFor.set(`${svgId}:${key}`, variant!.id)
      variantCount++
    }
  }
}

for (const [svgId, partId] of partIds) {
  const defaultId = variantFor.get(`${svgId}:white`) ?? variantFor.get(`${svgId}:black`)
  if (defaultId) await db.update(t.parts).set({ defaultVariantId: defaultId }).where(eq(t.parts.id, partId))
}

console.log(`✔ Seeded "${shoe!.name}": ${partIds.size} parts, ${variantCount} variants, ${RINGS.length} rings`)
client.close()
