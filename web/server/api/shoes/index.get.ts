import { asc, eq } from 'drizzle-orm'

/** Published shoes for the shoe picker. */
export default defineEventHandler(async () => {
  return useDb()
    .select({
      id: tables.shoes.id,
      name: tables.shoes.name,
      basePrice: tables.shoes.basePrice,
      previewPath: tables.shoes.previewPath
    })
    .from(tables.shoes)
    .where(eq(tables.shoes.published, true))
    .orderBy(asc(tables.shoes.id))
})
