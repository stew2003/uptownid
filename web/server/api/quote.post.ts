import { eq } from 'drizzle-orm'
import { quoteInput } from '../../shared/schemas'
import { quoteDesign, quoteShopItem } from '../../shared/pricing'
import { resolveSelection } from '../../shared/design'

/** Price a custom design or a shop item. Prices always come from the database, never the client. */
export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, parser(quoteInput))
  const opts = { localPickup: body.localPickup, supplyingShoes: body.supplyingShoes }

  if ('shopItemId' in body) {
    const item = await useDb().query.shopItems.findFirst({ where: eq(tables.shopItems.id, body.shopItemId) })
    if (!item) throw createError({ statusCode: 404, message: 'Shop item not found' })
    return quoteShopItem(item.price, opts)
  }

  const catalog = await loadCatalog(body.shoeId, { publishedOnly: true })
  const selection = resolveSelection(catalog, body.variantIds)
  if (!selection.ok) throw createError({ statusCode: 400, message: selection.error })

  return quoteDesign(
    catalog.shoe.basePrice,
    selection.variants,
    defaultVariantIds(catalog),
    ringPriceByOption(catalog),
    opts
  )
})
