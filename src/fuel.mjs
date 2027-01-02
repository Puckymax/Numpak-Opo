// Game prices in rupiah per millilitre. Keep these IDs and tariffs stable for v5.
export const grades = {
  ron90: { name: 'Bensin 90', rate: 10, color: '#39dba2' },
  ron92: { name: 'Bensin 92', rate: 13, color: '#65baff' },
  ron98: { name: 'Bensin 98', rate: 16, color: '#ff7771' },
  solar: { name: 'Solar', rate: 7, color: '#f5bf4b' },
  diesel: { name: 'Diesel 51', rate: 14, color: '#7dd5ed' },
}
// Fleet ID -> tank litres, litres/100 km at cruise, recommended pump choices.
export const specs = [
  [65, 11, 'ron92', 'ron98'],
  [5, 2.1, 'ron90', 'ron92'],
  [17, 6.4, 'ron92', 'ron98'],
  null,
  null,
  [300, 95, 'solar', 'diesel'],
  [160, 31, 'solar', 'diesel'],
  [180, 34, 'solar', 'diesel'],
  [7, 3.8, 'ron92', 'ron98'],
  null,
  [120, 19, 'solar', 'diesel'],
  [140, 23, 'solar', 'diesel'],
  [4.2, 1.8, 'ron90', 'ron92'],
  [8, 4.6, 'ron92', 'ron98'],
].map((row) => row && { capacity: row[0] * 1000, cruise: row[1], options: row.slice(2) })
const validId = (id) => Number.isInteger(id) && !!specs[id]
const whole = (n) => Number.isSafeInteger(n) && n >= 0
export const litres = (ml) => (ml / 1000).toLocaleString('id-ID', { maximumFractionDigits: 3 }) + ' L'
export const level = (fuel, id) => (validId(id) ? (fuel?.tanks[id] ?? specs[id].capacity * 0.6) : 0)
export function fuelCost(fuel) {
  if (fuel === undefined) return 0
  if (fuel?.plan !== 1 || !whole(fuel.serial)) return NaN
  for (const obj of [fuel.tanks, fuel.sold])
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return NaN
  for (const [key, ml] of Object.entries(fuel.tanks)) {
    const id = Number(key)
    if (String(id) !== key || !validId(id) || !whole(ml) || ml > specs[id].capacity) return NaN
  }
  let cost = 0
  for (const [grade, ml] of Object.entries(fuel.sold)) {
    if (!Object.hasOwn(grades, grade) || !whole(ml)) return NaN
    cost += grades[grade].rate * ml
  }
  return whole(cost) ? cost : NaN
}
export function burn(id, dt, previous, speed, payload = 0, hydraulics = false) {
  if (!validId(id) || dt <= 0) return 0
  const v = Math.abs(speed),
    acceleration = Math.max(0, (v - Math.abs(previous)) / dt)
  if (id === 5) return ((hydraulics ? 16 : v > 0.05 ? 11 : 0) * dt) / 3.6
  if (v < 0.05) return 0 // engine auto-stop while parked
  const drag = 0.78 + 0.22 * (v / 16) ** 2
  const load = 1 + Math.min(8, Math.max(0, payload)) * 0.065
  return specs[id].cruise * load * dt * (0.1 * v * (drag + Math.min(1.6, acceleration * 0.16)) + 0.018)
}
export function quoteFuel(id, current, grade, ml) {
  if (!validId(id) || !whole(current) || !whole(ml) || !ml || current + ml > specs[id].capacity) return null
  if (grade === 'aid') return current === 0 && ml === reserve(id) ? 0 : null
  return specs[id].options.includes(grade) ? grades[grade].rate * ml : null
}
export const reserve = (id) => (specs[id].capacity >= 100000 ? 2000 : 500)
export const initialFuel = () => ({ plan: 1, serial: 0, tanks: {}, sold: {} })

// Accumulate sub-millilitre consumption. Commit deltas against the latest
// balance on stop, change of vehicle, page hide or every five seconds.
export function fuelMeter(account) {
  let id = null,
    pending = 0,
    age = 0
  const amount = (i) => Math.max(0, level(account.data.fuel, i) - (i === id ? Math.floor(pending) : 0))
  function flush() {
    if (pending >= 1) account.consumeFuel(id, Math.floor(pending))
    pending = amount(id) === 0 ? 0 : pending % 1
    age = 0
  }
  function move(i, dt, previous, speed, load, hydraulics) {
    if (id !== i) {
      flush()
      id = i
      pending = 0
    }
    if (!validId(i) || !amount(i)) return
    const usage = burn(i, dt, previous, speed, load, hydraulics)
    pending += usage
    age += dt
    if (!amount(i) || age >= 5 || (!usage && pending >= 1)) flush()
  }
  return { amount, move, flush }
}
