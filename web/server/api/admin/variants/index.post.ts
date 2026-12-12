import { eq } from 'drizzle-orm'
import { variantInput } from '../../../../shared/schemas'

/** multipart: partId, optionId, x, y, width, price, file — a part's image in one material. */
export default defineEventHandler(async (event) => {
  const { fields, file } = await readForm(event, { requireFile: true })
  const body = parser(variantInput)(fields)
  const db = useDb()

  const part = await db.query.parts.findFirst({ where: eq(tables.parts.id, body.partId) })
  if (!part) throw createError({ statusCode: 404, message: 'Part not found' })

  const imagePath = await storeImage(file!, `variants/${part.shoeId}`)
  try {
    const [variant] = await db.insert(tables.variants).values({ ...body, imagePath }).returning()
    // the first image of a part becomes its default
    if (part.defaultVariantId == null) {
      await db.update(tables.parts).set({ defaultVariantId: variant!.id }).where(eq(tables.parts.id, part.id))
    }
    setResponseStatus(event, 201)
    return variant
  } catch (err) {
    await deleteStored(imagePath)
    if (isUniqueViolation(err)) {
      throw createError({ statusCode: 409, message: 'This part already has an image in that material' })
    }
    throw err
  }
})
