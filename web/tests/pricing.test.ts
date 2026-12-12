import { describe, expect, it } from 'vitest'
import { formatPrice, quoteDesign, quoteShopItem, SHIPPING, SUPPLIED_SHOES_CREDIT } from '../shared/pricing'

const ship = { localPickup: false, supplyingShoes: false }
const rings = new Map([[1, 0], [2, 40_00], [3, 60_00]]) // option id -> ring price

describe('quoteDesign', () => {
  const defaults = new Set([10, 20])

  it('charges only the base price and part prices for the default design', () => {
    const q = quoteDesign(150_00, [{ id: 10, optionId: 1, price: 5_00 }, { id: 20, optionId: 1, price: 5_00 }], defaults, rings, ship)
    expect(q).toEqual({ subtotal: 160_00, shipping: SHIPPING, total: 160_00 + SHIPPING })
  })

  it('adds a ring price once per distinct material on non-default parts', () => {
    const chosen = [
      { id: 11, optionId: 2, price: 5_00 }, // exotic
      { id: 21, optionId: 2, price: 5_00 }, // same exotic on another part: no second upcharge
      { id: 30, optionId: 3, price: 0 } // designer
    ]
    expect(quoteDesign(150_00, chosen, defaults, rings, ship).subtotal).toBe(150_00 + 10_00 + 40_00 + 60_00)
  })

  it('does not charge the ring price for a default variant even in a paid ring', () => {
    const q = quoteDesign(100_00, [{ id: 10, optionId: 3, price: 0 }], defaults, rings, ship)
    expect(q.subtotal).toBe(100_00)
  })

  it('credits supplied shoes without going below zero, and drops shipping for pickup', () => {
    const q = quoteDesign(50_00, [], defaults, rings, { localPickup: true, supplyingShoes: true })
    expect(q).toEqual({ subtotal: 0, shipping: 0, total: 0 })
    const q2 = quoteDesign(250_00, [], defaults, rings, { localPickup: false, supplyingShoes: true })
    expect(q2.subtotal).toBe(250_00 - SUPPLIED_SHOES_CREDIT)
  })
})

describe('quoteShopItem', () => {
  it('applies the same options', () => {
    expect(quoteShopItem(200_00, ship).total).toBe(200_00 + SHIPPING)
  })
})

describe('formatPrice', () => {
  it('drops cents for whole dollars', () => {
    expect(formatPrice(150_00)).toBe('$150')
    expect(formatPrice(12_50)).toBe('$12.50')
  })
})
