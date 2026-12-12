import { asc, eq, inArray } from 'drizzle-orm'
import type { ShoeCatalog } from '../../shared/types'

/** Load everything needed to edit, price or render one shoe. */
export async function loadCatalog(shoeId: number, { publishedOnly = false } = {}): Promise<ShoeCatalog> {
  const db = useDb()
  const shoe = await db.query.shoes.findFirst({ where: eq(tables.shoes.id, shoeId) })
  if (!shoe || (publishedOnly && !shoe.published)) {
    throw createError({ statusCode: 404, message: 'Shoe not found' })
  }

  const parts = await db.query.parts.findMany({
    where: eq(tables.parts.shoeId, shoeId),
    orderBy: [asc(tables.parts.position), asc(tables.parts.id)]
  })
  const variants = parts.length
    ? await db.query.variants.findMany({
        where: inArray(tables.variants.partId, parts.map((p) => p.id))
      })
    : []

  const optionIds = [...new Set(variants.map((v) => v.optionId))]
  const options = optionIds.length
    ? await db.query.options.findMany({
        where: inArray(tables.options.id, optionIds),
        orderBy: [asc(tables.options.position), asc(tables.options.id)]
      })
    : []

  const ringIds = [...new Set(options.map((o) => o.ringId))]
  const rings = ringIds.length
    ? await db.query.rings.findMany({
        where: inArray(tables.rings.id, ringIds),
        orderBy: [asc(tables.rings.position), asc(tables.rings.id)]
      })
    : []

  const { createdAt: _createdAt, ...shoeFields } = shoe
  return { shoe: shoeFields, parts, variants, options, rings }
}

export function ringPriceByOption(catalog: ShoeCatalog): Map<number, number> {
  const ringPrice = new Map(catalog.rings.map((r) => [r.id, r.price]))
  return new Map(catalog.options.map((o) => [o.id, ringPrice.get(o.ringId) ?? 0]))
}

export function defaultVariantIds(catalog: ShoeCatalog): Set<number> {
  return new Set(catalog.parts.map((p) => p.defaultVariantId).filter((id): id is number => id != null))
}
