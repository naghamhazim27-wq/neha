import type { CartLine } from '../context/OrderContext'

/** Item price plus selected add-ons, in the base currency (USD). */
export function lineUnitPrice(line: CartLine) {
  return line.item.price + line.addOns.reduce((sum, addOn) => sum + addOn.price, 0)
}

export function lineTotal(line: CartLine) {
  return lineUnitPrice(line) * line.quantity
}
