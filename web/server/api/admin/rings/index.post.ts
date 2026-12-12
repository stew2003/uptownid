import { ringInput } from '../../../../shared/schemas'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, parser(ringInput))
  const [ring] = await useDb()
    .insert(tables.rings)
    .values({ ...body, position: await nextPosition(tables.rings) })
    .returning()
  setResponseStatus(event, 201)
  return ring
})
