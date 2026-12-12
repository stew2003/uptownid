import { asc, count, eq } from 'drizzle-orm'

/** All shoes, including drafts, with how far along their setup is. */
export default defineEventHandler(async () => {
  const db = useDb()
  const shoes = await db.select().from(tables.shoes).orderBy(asc(tables.shoes.id))
  const partCounts = await db
    .select({ shoeId: tables.parts.shoeId, parts: count() })
    .from(tables.parts)
    .groupBy(tables.parts.shoeId)
  const variantCounts = await db
    .select({ shoeId: tables.parts.shoeId, variants: count() })
    .from(tables.variants)
    .innerJoin(tables.parts, eq(tables.variants.partId, tables.parts.id))
    .groupBy(tables.parts.shoeId)

  return shoes.map((s) => ({
    ...s,
    parts: partCounts.find((c) => c.shoeId === s.id)?.parts ?? 0,
    variants: variantCounts.find((c) => c.shoeId === s.id)?.variants ?? 0
  }))
})
