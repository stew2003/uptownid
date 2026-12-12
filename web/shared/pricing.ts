// All amounts are in cents.

export const SHIPPING = 20_00
/** Credit when the customer sends in their own pair of shoes. */
export const SUPPLIED_SHOES_CREDIT = 100_00

export interface QuoteOptions {
  localPickup: boolean
  supplyingShoes: boolean
}

export interface Quote {
  subtotal: number
  shipping: number
  total: number
}

export interface PricedVariant {
  id: number
  optionId: number
  price: number
}

function finish(subtotal: number, { localPickup, supplyingShoes }: QuoteOptions): Quote {
  const credited = Math.max(0, subtotal - (supplyingShoes ? SUPPLIED_SHOES_CREDIT : 0))
  const shipping = localPickup ? 0 : SHIPPING
  return { subtotal: credited, shipping, total: credited + shipping }
}

/**
 * Price of a custom design:
 *   base shoe price
 * + each chosen variant's own price
 * + each ring's upcharge, once per distinct material used on a non-default part
 */
export function quoteDesign(
  basePrice: number,
  chosen: PricedVariant[],
  defaultVariantIds: ReadonlySet<number>,
  ringPriceByOption: ReadonlyMap<number, number>,
  opts: QuoteOptions
): Quote {
  let subtotal = basePrice
  const chargedOptions = new Set<number>()

  for (const v of chosen) {
    subtotal += v.price
    if (!defaultVariantIds.has(v.id) && !chargedOptions.has(v.optionId)) {
      chargedOptions.add(v.optionId)
      subtotal += ringPriceByOption.get(v.optionId) ?? 0
    }
  }

  return finish(subtotal, opts)
}

export function quoteShopItem(price: number, opts: QuoteOptions): Quote {
  return finish(price, opts)
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2
  }).format(cents / 100)
}
