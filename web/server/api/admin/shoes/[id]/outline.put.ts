import { eq } from 'drizzle-orm'
import { OutlineError } from '../../../../utils/outline'

/**
 * Upload (or replace) the outline SVG. Each <path id> becomes a part. On replace,
 * parts are matched by id: existing ones keep their images, new ones are added,
 * and parts no longer in the outline are removed.
 */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, id) })
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })

  const form = (await readMultipartFormData(event)) ?? []
  const file = form.find((f) => f.name === 'file' && f.filename)
  if (!file) throw createError({ statusCode: 400, message: 'No file uploaded' })
  if (file.data.length > MAX_UPLOAD_BYTES) throw createError({ statusCode: 413, message: 'File is larger than 4 MB' })

  let outline
  try {
    outline = parseOutline(file.data.toString('utf8'))
  } catch (err) {
    if (err instanceof OutlineError) throw createError({ statusCode: 400, message: err.message })
    throw err
  }

  const existing = await db.select().from(tables.parts).where(eq(tables.parts.shoeId, id))
  const bySvgId = new Map(existing.map((p) => [p.svgId, p]))
  const incoming = new Set(outline.paths.map((p) => p.svgId))
  let position = existing.reduce((m, p) => Math.max(m, p.position), -1) + 1

  for (const path of outline.paths) {
    const part = bySvgId.get(path.svgId)
    if (part) {
      await db.update(tables.parts).set({ pathData: path.pathData }).where(eq(tables.parts.id, part.id))
    } else {
      await db.insert(tables.parts).values({
        shoeId: id,
        svgId: path.svgId,
        pathData: path.pathData,
        name: humanize(path.svgId),
        position: position++
      })
    }
  }
  const removed = existing.filter((p) => !incoming.has(p.svgId))
  await deleteParts(removed.map((p) => p.id))

  const resized = shoe.width !== outline.width || shoe.height !== outline.height
  await db.update(tables.shoes).set({ width: outline.width, height: outline.height }).where(eq(tables.shoes.id, id))

  return {
    added: outline.paths.filter((p) => !bySvgId.has(p.svgId)).length,
    removed: removed.length,
    warning: resized && existing.length
      ? 'The outline size changed; check that existing images still line up.'
      : null
  }
})
