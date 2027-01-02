// Permanent SKU and simulated price pairs for the optional v5 groceries ledger.
export const goods = [
  ['tea', 'Teh melati', '350 ml', 4000],
  ['milk', 'Susu cokelat', '250 ml', 6500],
  ['water', 'Air mineral', '600 ml', 3000],
  ['chips', 'Keripik tempe', '80 g', 7500],
  ['bread', 'Roti sisir', '90 g', 5500],
  ['cake', 'Brem Solo', '100 g', 9000],
  ['noodles', 'Mi goreng', '85 g', 3500],
  ['coffee', 'Kopi tubruk', '5 saset', 8500],
  ['sugar', 'Gula pasir', '500 g', 9500],
].map(([sku, name, size, price]) => ({ sku, name, size, price }))
export const sections = ['Minuman dingin', 'Camilan', 'Sembako']
export const basketLimit = 12

export function bill(items) {
  if (!items || typeof items !== 'object' || Array.isArray(items)) return null
  let total = 0,
    count = 0
  for (const [sku, qty] of Object.entries(items)) {
    const item = goods.find((g) => g.sku === sku)
    if (!item || !Number.isSafeInteger(qty) || qty <= 0) return null
    count += qty
    total += item.price * qty
  }
  return Number.isSafeInteger(total) ? { count, total } : null
}
