import { galleryInput } from '../../../shared/schemas'
import { resolveSelection } from '../../../shared/design'

/**
 * Save a design to the public gallery. The server renders the image from the
 * chosen variants, so every gallery entry is a real design, not an arbitrary upload.
 */
export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, parser(galleryInput))

  const catalog = await loadCatalog(body.shoeId, { publishedOnly: true })
  const selection = resolveSelection(catalog, body.variantIds)
  if (!selection.ok) throw createError({ statusCode: 400, message: selection.error })

  const png = await renderDesign(event, catalog.shoe, catalog.parts, selection.variants)
  const imagePath = await storeBytes('gallery', png, 'image/png')

  const [entry] = await useDb()
    .insert(tables.galleryEntries)
    .values({
      shoeId: catalog.shoe.id,
      designName: body.designName || null,
      creatorName: body.creatorName || null,
      creatorEmail: body.creatorEmail?.toLowerCase() || null,
      imagePath,
      variantIds: selection.variants.map((v) => v.id)
    })
    .returning({
      id: tables.galleryEntries.id,
      designName: tables.galleryEntries.designName,
      creatorName: tables.galleryEntries.creatorName,
      imagePath: tables.galleryEntries.imagePath,
      createdAt: tables.galleryEntries.createdAt
    })

  setResponseStatus(event, 201)
  return entry
})
