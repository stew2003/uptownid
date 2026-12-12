import { desc, eq, lt } from 'drizzle-orm'
import { encodeDesign } from '../../../shared/design'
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
      createdAt: tables.galleryEntries.createdAt,
      variantIds: tables.galleryEntries.variantIds,
      published: tables.shoes.published
    })
    .from(tables.galleryEntries)
    .leftJoin(tables.shoes, eq(tables.shoes.id, tables.galleryEntries.shoeId))
    .where(before ? lt(tables.galleryEntries.id, before) : undefined)
    .orderBy(desc(tables.galleryEntries.id))
    .limit(limit + 1)

  return {
    // `design` opens the entry in the lab as a starting point (only while its shoe is published)
    entries: rows.slice(0, limit).map(({ variantIds, published, ...entry }) => ({
      ...entry,
      design: published ? encodeDesign(variantIds) : null
    })),
    nextCursor: rows.length > limit ? rows[limit - 1]!.id : null
  }
})
