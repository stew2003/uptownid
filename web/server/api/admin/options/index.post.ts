import { eq } from 'drizzle-orm'
import { optionInput } from '../../../../shared/schemas'

/** multipart: name, ringId, file (icon) */
export default defineEventHandler(async (event) => {
  const { fields, file } = await readForm(event, { requireFile: true })
  const body = parser(optionInput)(fields)
  const [option] = await useDb()
    .insert(tables.options)
    .values({
      ...body,
      iconPath: await storeImage(file!, 'options'),
      position: await nextPosition(tables.options, eq(tables.options.ringId, body.ringId))
    })
    .returning()
  setResponseStatus(event, 201)
  return option
})
