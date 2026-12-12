import { asc } from 'drizzle-orm'

/** All rings with their options, for the catalog page and the variant form. */
export default defineEventHandler(async () => {
  const db = useDb()
  const [rings, options] = await Promise.all([
    db.select().from(tables.rings).orderBy(asc(tables.rings.position), asc(tables.rings.id)),
    db.select().from(tables.options).orderBy(asc(tables.options.position), asc(tables.options.id))
  ])
  return rings.map((r) => ({ ...r, options: options.filter((o) => o.ringId === r.id) }))
})
