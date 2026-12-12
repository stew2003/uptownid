import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const [item] = await useDb().delete(tables.shopItems).where(eq(tables.shopItems.id, id)).returning()
  if (!item) throw createError({ statusCode: 404, message: 'Item not found' })
  await deleteStored(item.imagePath)
  setResponseStatus(event, 204)
})
