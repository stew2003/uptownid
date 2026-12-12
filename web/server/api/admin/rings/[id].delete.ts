import { eq, inArray } from 'drizzle-orm'

/** Deleting a ring deletes its options and every part image drawn in them. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const options = await db.select().from(tables.options).where(eq(tables.options.ringId, id))
  const optionIds = options.map((o) => o.id)
  if (optionIds.length) {
    const variants = await db
      .select({ id: tables.variants.id })
      .from(tables.variants)
      .where(inArray(tables.variants.optionId, optionIds))
    await deleteVariants(variants.map((v) => v.id))
    await db.delete(tables.options).where(inArray(tables.options.id, optionIds))
  }
  await db.delete(tables.rings).where(eq(tables.rings.id, id))
  await deleteStored(...options.map((o) => o.iconPath))
  setResponseStatus(event, 204)
})
