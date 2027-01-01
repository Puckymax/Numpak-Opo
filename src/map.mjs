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

// Station footprints span several streets. A pointer rounded to a CSS pixel
// can miss the short access road, especially in portrait. Select the forecourt
// for clicks on a station label, its marker or the actual approach.
export function stationShortcut(x, z) {
  if (Math.hypot(x - 1804, z - 620) <= 35 || (x >= 1660 && x <= 1920 && z >= 710 && z <= 765))
    return 'soloKota'
  if (Math.hypot(x + 2640, z + 925) <= 40 || (x >= -2760 && x <= -2480 && z >= -1052 && z <= -997))
    return 'purwosari'
  return null
}

// Sangkrah. The through track and centre door define the local frame.
// Looking at the street facade, +x is right and +z points toward the street.
const angle = Math.atan2(45.3, 62.1)
const a = Math.cos(angle),
  b = Math.sin(angle)
const baseX = 1795.4,
  baseZ = 607.6 + ((baseX - 1762.5) * b) / a
export const stationPoint = (x, z) => [baseX - a * x + b * z, baseZ - b * x - a * z]

export const stationApronEdge = 8.2
export const stationAxis = [a, b]
