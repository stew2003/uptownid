import { eq } from 'drizzle-orm'
import { optionInput } from '../../../../shared/schemas'

/** multipart: name, ringId, optional file (new icon) */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const db = useDb()
  const existing = await db.query.options.findFirst({ where: eq(tables.options.id, id) })
  if (!existing) throw createError({ statusCode: 404, message: 'Option not found' })

  const { fields, file } = await readForm(event)
  const body = parser(optionInput)(fields)
  const iconPath = file ? await storeImage(file, 'options') : existing.iconPath

  const [option] = await db.update(tables.options).set({ ...body, iconPath }).where(eq(tables.options.id, id)).returning()
  if (file) await deleteStored(existing.iconPath)
  return option
})
