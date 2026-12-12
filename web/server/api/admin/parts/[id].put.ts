import { and, eq } from 'drizzle-orm'
import { partInput } from '../../../../shared/schemas'

/** Rename a part or choose its default material. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const body = await readValidatedBody(event, parser(partInput))
  const db = useDb()

  if (body.defaultVariantId != null) {
    const variant = await db.query.variants.findFirst({
      where: and(eq(tables.variants.id, body.defaultVariantId), eq(tables.variants.partId, id))
    })
    if (!variant) throw createError({ statusCode: 400, message: 'That image belongs to a different part' })
  }

  const [part] = await db.update(tables.parts).set(body).where(eq(tables.parts.id, id)).returning()
  if (!part) throw createError({ statusCode: 404, message: 'Part not found' })
  return part
})
