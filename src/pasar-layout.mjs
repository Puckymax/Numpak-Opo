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
export function inPasar(u, v) {
  if (u < 1200 || u > 1380 || v < -176 || v > -18) return false
  const [x, z] = pasarLocal(u, v)
  return Math.hypot(x, z) < 24 || (z < -17 && z >= -115 && Math.abs(x) <= Math.min(40, -z * 0.75))
}
export function pasarHint(u, v) {
  const [x, z] = pasarLocal(u, v)
  if (Math.hypot(x, z) < 13) return 'Tugu Jam'
  if (Math.abs(x) < 10.5 && z < -39 && z > -92)
    return z > -64 ? 'Los buah • Pasar Gede' : 'Jajanan Solo • Pasar Gede'
  return 'Pintu Pasar Gede • ' + Math.ceil(Math.hypot(x, z + 39)) + ' m'
}
