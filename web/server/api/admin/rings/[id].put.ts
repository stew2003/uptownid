import { eq } from 'drizzle-orm'
import { ringInput } from '../../../../shared/schemas'

export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const body = await readValidatedBody(event, parser(ringInput))
  const [ring] = await useDb().update(tables.rings).set(body).where(eq(tables.rings.id, id)).returning()
  if (!ring) throw createError({ statusCode: 404, message: 'Ring not found' })
  return ring
})
