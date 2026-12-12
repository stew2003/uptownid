import { adminInput } from '../../../../shared/schemas'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, parser(adminInput))
  const [admin] = await useDb()
    .insert(tables.admins)
    .values({ email: body.email.toLowerCase(), name: body.name || null })
    .onConflictDoNothing()
    .returning()
  if (!admin) throw createError({ statusCode: 409, message: 'That email is already an admin' })
  setResponseStatus(event, 201)
  return admin
})
