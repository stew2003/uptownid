import { asc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const rows = await useDb().select().from(tables.admins).orderBy(asc(tables.admins.email))
  return { admins: rows, bootstrap: bootstrapAdminEmails() }
})
