import { eq } from 'drizzle-orm'
import { variantUpdate } from '../../../../shared/schemas'

/** Reposition, reprice or replace the image. multipart: any of x, y, width, price, file. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const existing = await db.query.variants.findFirst({ where: eq(tables.variants.id, id) })
  if (!existing) throw createError({ statusCode: 404, message: 'Variant not found' })

  const { fields, file } = await readForm(event)
  const body = parser(variantUpdate)(fields)
  const imagePath = file ? await storeImage(file, `variants/${existing.partId}`) : existing.imagePath

  const [variant] = await db
    .update(tables.variants)
    .set({ ...body, imagePath })
    .where(eq(tables.variants.id, id))
    .returning()
  if (file) await deleteStored(existing.imagePath)
  return variant
})
