import { eq } from 'drizzle-orm'

/** Deleting an option deletes every part image drawn in it. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const option = await db.query.options.findFirst({ where: eq(tables.options.id, id) })
  if (!option) throw createError({ statusCode: 404, message: 'Option not found' })

  const variants = await db
    .select({ id: tables.variants.id })
    .from(tables.variants)
    .where(eq(tables.variants.optionId, id))
  await deleteVariants(variants.map((v) => v.id))
  await db.delete(tables.options).where(eq(tables.options.id, id))
  await deleteStored(option.iconPath)
  setResponseStatus(event, 204)
})
