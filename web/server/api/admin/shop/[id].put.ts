import { eq } from 'drizzle-orm'
import { shopItemInput } from '../../../../shared/schemas'

/** multipart: name, price, optional file */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const existing = await db.query.shopItems.findFirst({ where: eq(tables.shopItems.id, id) })
  if (!existing) throw createError({ statusCode: 404, message: 'Item not found' })

  const { fields, file } = await readForm(event)
  const body = parser(shopItemInput)(fields)
  const imagePath = file ? await storeImage(file, 'shop') : existing.imagePath
  const [item] = await db.update(tables.shopItems).set({ ...body, imagePath }).where(eq(tables.shopItems.id, id)).returning()
  if (file) await deleteStored(existing.imagePath)
  return item
})
