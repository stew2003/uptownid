import { reorderInput } from '../../../../shared/schemas'

export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, parser(reorderInput))
  await reorder(tables.options, ids)
  setResponseStatus(event, 204)
})
