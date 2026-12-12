import { shopItemInput } from '../../../../shared/schemas'

/** multipart: name, price, file */
export default defineEventHandler(async (event) => {
  const { fields, file } = await readForm(event, { requireFile: true })
  const body = parser(shopItemInput)(fields)
  const [item] = await useDb()
    .insert(tables.shopItems)
    .values({ ...body, imagePath: await storeImage(file!, 'shop'), position: await nextPosition(tables.shopItems) })
    .returning()
  setResponseStatus(event, 201)
  return item
})
