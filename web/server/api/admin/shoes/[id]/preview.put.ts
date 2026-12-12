import { eq } from 'drizzle-orm'

/** multipart: file — the picture shown in the shoe picker. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, id) })
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })

  const { file } = await readForm(event, { requireFile: true })
  const previewPath = await storeImage(file!, 'shoes/preview')
  const [updated] = await db.update(tables.shoes).set({ previewPath }).where(eq(tables.shoes.id, id)).returning()
  await deleteStored(shoe.previewPath)
  return updated
})
