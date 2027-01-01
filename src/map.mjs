// Metres east and south of 110.82 E, 7.57 S. Use the narrower shared
// boundary for a margin around each seam so cars can cross without clipping.
export function inCity(x, z, margin = 5) {
  const centre = x >= -1100 + margin && x <= 1210 - margin && z >= -880 + margin && z <= 770 - margin
  const west = x >= -2830 + margin && x <= -1100 - margin && z >= -1110 + margin && z <= -210 - margin
  const join = Math.abs(x + 1100) <= margin && z >= -880 + margin && z <= -210 - margin
  const east = x >= 1210 + margin && x <= 2110 - margin && z >= 230 + margin && z <= 870 - margin
  const sangkrah = Math.abs(x - 1210) <= margin && z >= 230 + margin && z <= 770 - margin
  return centre || west || join || east || sangkrah
}

export const overview = { x: -360, z: -120, width: 5100, height: 2150 }
export function mapPoint(x, y) {
  return [overview.x + (x - 0.5) * overview.width, overview.z + (y - 0.5) * overview.height]
}
