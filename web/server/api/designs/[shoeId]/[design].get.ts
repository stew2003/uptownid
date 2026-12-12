import { decodeDesign, resolveSelection } from '../../../../shared/design'

/**
 * Render a design as a PNG: /api/designs/1/1z.2a.3b.png
 * The URL fully describes the image, so it can be shared, downloaded and cached.
 */
export default defineEventHandler(async (event) => {
  const shoeId = Number(getRouterParam(event, 'shoeId'))
  const variantIds = decodeDesign(getRouterParam(event, 'design')?.replace(/\.png$/, ''))
  if (!Number.isSafeInteger(shoeId) || !variantIds.length) {
    throw createError({ statusCode: 400, message: 'Invalid design' })
  }

  const catalog = await loadCatalog(shoeId, { publishedOnly: true })
  const selection = resolveSelection(catalog, variantIds)
  if (!selection.ok) throw createError({ statusCode: 400, message: selection.error })

  const png = await renderDesign(event, catalog.shoe, catalog.parts, selection.variants)

  setHeader(event, 'Content-Type', 'image/png')
  // admins can re-position art, so don't cache forever
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
  if (getQuery(event).download !== undefined) {
    setHeader(event, 'Content-Disposition', 'attachment; filename="uptownid-design.png"')
  }
  return png
})
