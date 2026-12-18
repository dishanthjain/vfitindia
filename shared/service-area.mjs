import rules from './delivery.json' with { type: 'json' }

const localProductIds = new Set(rules.varanasiOnlyProductIds)
const localPins = new Set(rules.varanasiPins)

export const deliveryError = 'Items in your bag cannot be delivered to this PIN code. Enter an eligible Varanasi PIN code or remove the Varanasi-only items to continue.'

export function requiresVaranasiDelivery(productIds) {
  return productIds.some(id => localProductIds.has(id))
}

export function isVaranasiPin(pin) {
  return localPins.has(pin.trim())
}
