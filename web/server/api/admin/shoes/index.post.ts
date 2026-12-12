import { shoeInput } from '../../../../shared/schemas'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, parser(shoeInput))
  const [shoe] = await useDb()
    .insert(tables.shoes)
    .values({ name: body.name, basePrice: body.basePrice, published: false })
    .returning()
  setResponseStatus(event, 201)
  return shoe
})
