// Align the local court with OSM service way 814825993. Facing the gold
// letters, the museum wing is on the right and the portico is on the left.
const a = -Math.cos(0.34),
  b = -Math.sin(0.34)
export const heritageAxis = [a, b]
const cx = -7200 - a * 40.75 + b * 2.1,
  cz = -1630 - b * 40.75 - a * 2.1
export const heritagePoint = (x, z) => [cx + a * x - b * z, cz + b * x + a * z]
export const heritageLocal = (u, v) => [a * (u - cx) + b * (v - cz), a * (v - cz) - b * (u - cx)]
export const heritageArrival = [0, 31]
export function inHeritage(u, v) {
  if (u < -7310 || u > -7095 || v < -1780 || v > -1580) return false
  const [x, z] = heritageLocal(u, v)
  return x >= -25 && x <= 151 && z >= -16 && z <= 108
}
export function heritageHint(u, v) {
  const [x, z] = heritageLocal(u, v)
  if (x > 60) return 'Bekas Pabrik Gula Gembongan'
  if (z < 2 && Math.abs(x) < 3) return 'Serambi • The Heritage Palace'
  return 'The Heritage Palace • ' + Math.ceil(Math.hypot(x, z)) + ' m'
}
