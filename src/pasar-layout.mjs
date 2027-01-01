// Local +X runs to the right when facing the market from the roundabout.
// The origin is the centre of the OSM traffic circle. -Z enters the market.
const norm = Math.hypot(1, 0.3)
export const pasarAxis = [0.3 / norm, 1 / norm]
export const pasarArrival = [3.75, -17.5]
export const pasarPoint = (x, z) => {
  const [a, b] = pasarAxis
  return [1235.45 + a * x - b * z, -69.8 + b * x + a * z]
}
export const pasarLocal = (u, v) => {
  const [a, b] = pasarAxis
  return [a * (u - 1235.45) + b * (v + 69.8), a * (v + 69.8) - b * (u - 1235.45)]
}
// Only the OSM arcs belong to the ring. Do not repaint the joining roads.
export function clockArc(x, z, a, b, length) {
  return (
    Math.hypot(x - 1235.45, z + 69.8) < 16.4 &&
    Math.hypot(x + a * length - 1235.45, z + b * length + 69.8) < 16.4
  )
}
export function inPasar(u, v) {
  if (u < 1200 || u > 1380 || v < -176 || v > -18) return false
  const [x, z] = pasarLocal(u, v)
  return (
    (x < -25 && x >= -70 && z < -10 && z > -62) ||
    Math.hypot(x, z) < 24 ||
    (z < -17 && z >= -115 && Math.abs(x) <= Math.min(40, -z * 0.75))
  )
}
export function pasarHint(u, v) {
  const [x, z] = pasarLocal(u, v)
  if (Math.hypot(x, z) < 13) return 'Tugu Jam'
  if (x < -25 && z > -62) return 'Pasar Gede Barat'
  if (Math.abs(x) < 10.5 && z < -39 && z > -92)
    return z > -64 ? 'Los buah • Pasar Gede' : 'Jajanan Solo • Pasar Gede'
  return 'Pintu Pasar Gede • ' + Math.ceil(Math.hypot(x, z + 39)) + ' m'
}

// Front counters face +Z. Blok Barat steps around the second street.
export const westHalls = [
  [-53, -32, 16, 26],
  [-37, -23, 15, 12],
  [-60, -50, 10, 10],
]
export const pasarCarts = [
  [-8.9, -37, -1],
  [8.9, -37, -1],
  [15, -41, -1],
  [-16, -44, -1],
]
export const pasarCabs = [
  [-6, -27.8],
  [8, -27.7],
  [11, -27.7],
]

// Leave three continuous pedestrian aisles between the island counters and stores.
export const counters = Array.from({ length: 14 }, (_, i) => ({
  side: i % 2 ? 1 : -1,
  z: -49 - 6 * Math.floor(i / 2),
  menu: i,
}))
