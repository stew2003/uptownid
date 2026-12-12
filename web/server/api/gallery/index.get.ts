import { desc, lt } from 'drizzle-orm'
import { z } from 'zod'

const query = z.object({
  before: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(60).default(24)
})

/** Newest designs first, paginated by id cursor. Emails are never included here. */
export default defineEventHandler(async (event) => {
  const { before, limit } = await getValidatedQuery(event, parser(query))
  const rows = await useDb()
    .select({
      id: tables.galleryEntries.id,
      shoeId: tables.galleryEntries.shoeId,
      designName: tables.galleryEntries.designName,
      creatorName: tables.galleryEntries.creatorName,
      imagePath: tables.galleryEntries.imagePath,
      createdAt: tables.galleryEntries.createdAt
    })
    .from(tables.galleryEntries)
    .where(before ? lt(tables.galleryEntries.id, before) : undefined)
    .orderBy(desc(tables.galleryEntries.id))
    .limit(limit + 1)

  return {
    entries: rows.slice(0, limit),
    nextCursor: rows.length > limit ? rows[limit - 1]!.id : null
  }
})
