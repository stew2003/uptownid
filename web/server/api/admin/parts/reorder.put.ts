import { reorderInput } from '../../../../shared/schemas'

/** Parts are drawn in this order (first = bottom layer). */
export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, parser(reorderInput))
  await reorder(tables.parts, ids)
  setResponseStatus(event, 204)
})
