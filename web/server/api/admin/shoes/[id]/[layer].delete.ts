import { eq } from 'drizzle-orm'
import { z } from 'zod'

const layerParam = z.object({ id: z.coerce.number().int().positive(), layer: z.enum(['shadow', 'watermark']) })

export default defineEventHandler(async (event) => {
  const { id, layer } = await getValidatedRouterParams(event, parser(layerParam))
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, id) })
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })

  const [updated] = await db.update(tables.shoes).set({ [layer]: null }).where(eq(tables.shoes.id, id)).returning()
  await deleteStored(shoe[layer]?.path)
  return updated
})
