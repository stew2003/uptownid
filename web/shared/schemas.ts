import { z } from 'zod'

const id = z.coerce.number().int().positive()
const cents = z.coerce.number().int().min(0).max(10_000_00)
const name = z.string().trim().min(1).max(100)
const coord = z.coerce.number().int().min(-10_000).max(10_000)

export const idParam = z.object({ id })

export const ringInput = z.object({ name, price: cents })
export const optionInput = z.object({ ringId: id, name })
export const reorderInput = z.object({ ids: z.array(id).min(1) })

export const shoeInput = z.object({
  name,
  basePrice: cents,
  published: z.boolean().optional()
})

export const placementInput = z.object({
  x: coord,
  y: coord,
  width: z.coerce.number().int().min(1).max(10_000)
})

export const partInput = z.object({
  name,
  defaultVariantId: id.nullable().optional()
})

export const variantInput = placementInput.extend({
  partId: id,
  optionId: id,
  price: cents
})

export const variantUpdate = placementInput.extend({ price: cents }).partial()

export const shopItemInput = z.object({ name, price: cents })

export const designInput = z.object({
  shoeId: id,
  variantIds: z.array(id).min(1).max(100)
})

export const galleryInput = designInput.extend({
  designName: z.string().trim().max(50).optional(),
  creatorName: z.string().trim().max(100).optional(),
  creatorEmail: z.union([z.email().max(200), z.literal('')]).optional()
})

export const quoteInput = z.union([
  designInput.extend({ localPickup: z.boolean(), supplyingShoes: z.boolean() }),
  z.object({ shopItemId: id, localPickup: z.boolean(), supplyingShoes: z.boolean() })
])

export const adminInput = z.object({
  email: z.email().max(200),
  name: z.string().trim().max(100).optional()
})
