// Plan 1 follows the immutable fleet IDs. Preserve these prices for older saves.
export const prices = Object.freeze([
  1250000, 125000, 650000, 0, 25000, 980000, 850000, 540000, 285000, 60000, 390000, 460000, 95000, 325000,
])
export const starter = 3
export const catalog = prices.map((_, i) => i).sort((a, b) => prices[a] - prices[b])
export const initialGarage = { plan: 1, bought: [], active: null }
export const validId = (id) => Number.isInteger(id) && id >= 0 && id < prices.length
export const owns = (garage, id) => id === starter || garage.bought.includes(id)
export const spent = (garage) => garage.bought.reduce((total, id) => total + prices[id], 0)

export function validGarage(g) {
  return (
    g &&
    g.plan === 1 &&
    Array.isArray(g.bought) &&
    g.bought.length < prices.length &&
    g.bought.every((id) => validId(id) && id !== starter) &&
    new Set(g.bought).size === g.bought.length &&
    (g.active === null || (validId(g.active) && owns(g, g.active)))
  )
}
