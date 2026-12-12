import { eq } from 'drizzle-orm'

/** Delete a shoe, its parts and all their images. Gallery entries stay (their images are standalone). */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, id) })
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })

  const parts = await db.select({ id: tables.parts.id }).from(tables.parts).where(eq(tables.parts.shoeId, id))
  await deleteParts(parts.map((p) => p.id))
  await db.batch([
    db.update(tables.galleryEntries).set({ shoeId: null }).where(eq(tables.galleryEntries.shoeId, id)),
    db.delete(tables.shoes).where(eq(tables.shoes.id, id))
  ])
  await deleteStored(shoe.previewPath, shoe.shadow?.path, shoe.watermark?.path)
  setResponseStatus(event, 204)
})
