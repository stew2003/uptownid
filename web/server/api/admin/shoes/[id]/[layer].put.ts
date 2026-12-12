import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { placementInput } from '../../../../../shared/schemas'

const layerParam = z.object({ id: z.coerce.number().int().positive(), layer: z.enum(['shadow', 'watermark']) })

/**
 * Set the shadow (drawn under the shoe) or watermark (drawn over it at 50%).
 * multipart: x, y, width, optional file (required the first time).
 */
export default defineEventHandler(async (event) => {
  const { id, layer } = await getValidatedRouterParams(event, parser(layerParam))
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, id) })
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })

  const current = shoe[layer]
  const { fields, file } = await readForm(event, { requireFile: !current })
  const placement = parser(placementInput)(fields)
  const path = file ? await storeImage(file, `shoes/${layer}`) : current!.path

  const [updated] = await db
    .update(tables.shoes)
    .set({ [layer]: { path, ...placement } })
    .where(eq(tables.shoes.id, id))
    .returning()
  if (file && current) await deleteStored(current.path)
  return updated
})
