// Metres east and south of 110.82 E, 7.57 S. The two districts overlap at
// x = -1100. A continuous shared edge lets cars and pedestrians cross it.
export function inCity(x, z, margin = 5) {
  const centre = x >= -1100 + margin && x <= 1210 - margin && z >= -880 + margin && z <= 770 - margin
  const west = x >= -2830 + margin && x <= -1100 - margin && z >= -1110 + margin && z <= -210 - margin
  const join = Math.abs(x + 1100) <= margin && z >= -880 + margin && z <= -210 - margin
  return centre || west || join
}

export const overview = { x: -810, z: -170, width: 4200, height: 2050 }
export function mapPoint(x, y) {
  return [overview.x + (x - 0.5) * overview.width, overview.z + (y - 0.5) * overview.height]
}
