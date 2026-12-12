import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const admin = await db.query.admins.findFirst({ where: eq(tables.admins.id, id) })
  if (!admin) throw createError({ statusCode: 404, message: 'Admin not found' })
  if (admin.email === event.context.admin?.email) {
    throw createError({ statusCode: 400, message: "You can't remove yourself" })
  }
  await db.delete(tables.admins).where(eq(tables.admins.id, id))
  setResponseStatus(event, 204)
})
