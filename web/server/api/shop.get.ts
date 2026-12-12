import { asc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  return useDb()
    .select({
      id: tables.shopItems.id,
      name: tables.shopItems.name,
      imagePath: tables.shopItems.imagePath,
      price: tables.shopItems.price,
      position: tables.shopItems.position
    })
    .from(tables.shopItems)
    .orderBy(asc(tables.shopItems.position), asc(tables.shopItems.id))
})
