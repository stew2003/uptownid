import { desc } from 'drizzle-orm'

/** The gallery with creator emails, for moderation. */
export default defineEventHandler(async () => {
  return useDb().select().from(tables.galleryEntries).orderBy(desc(tables.galleryEntries.id)).limit(500)
})
