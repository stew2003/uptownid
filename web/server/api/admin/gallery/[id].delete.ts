import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const [entry] = await useDb().delete(tables.galleryEntries).where(eq(tables.galleryEntries.id, id)).returning()
  if (!entry) throw createError({ statusCode: 404, message: 'Gallery entry not found' })
  await deleteStored(entry.imagePath)
  setResponseStatus(event, 204)
})
