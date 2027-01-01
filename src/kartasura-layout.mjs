// +z faces out from each landmark, +x is right when facing its front.
function place(id, name, x, z, angle, arrival, label) {
  const a = Math.cos(angle),
    b = Math.sin(angle)
  return {
    id,
    name,
    arrival,
    label,
    axis: [a, b],
    at: (u, v) => [x + a * u - b * v, z + b * u + a * v],
    local: (u, v) => [a * (u - x) + b * (v - z), a * (v - z) - b * (u - x)],
  }
}
// The road centreline on the six roundabout ways fits a 13.3 m circle.
// Its centre is ~6 m from the monument POI. Keep the island concentric.
export const tugu = place(
  'kartasura',
  'Bundaran Kartasura',
  -9191.1,
  -2169.2,
  -1.37,
  [-2, 37],
  [-9390, -2300],
)
export const pasar = place(
  'pasarKartasura',
  'Pasar Kartasura',
  -8774.2,
  -2017.5,
  -Math.PI + 0.444,
  [0, 11],
  [-8830, -1810],
)
export const terminal = place(
  'terminalKartasura',
  'Terminal Kartasura',
  -9344,
  -2848,
  0.182,
  [0, 37],
  [-9420, -3040],
)
export const petilasan = place(
  'petilasan',
  'Petilasan Kartasura',
  -8994,
  -1175.5,
  1.94,
  [3, 20],
  [-9000, -950],
)
export const kartasuraStops = [tugu, pasar, terminal, petilasan]

export function kartasuraArea(x, z) {
  if (x > -8620 || x < -9530) return null
  for (const site of kartasuraStops) {
    const [u, v] = site.local(x, z)
    if (site === tugu && Math.hypot(u, v) < 56) return tugu
    if (site === pasar && Math.abs(u) < 52 && v >= -71 && v < 16) return pasar
    if (site === terminal && Math.abs(u) < 58 && v >= -115 && v < 56) return terminal
    if (site === petilasan && u >= -73 && u <= 53 && v >= -190 && v < 29) return petilasan
  }
  return null
}
export function kartasuraShortcut(x, z) {
  if (x > -7700) return null
  for (const site of kartasuraStops) {
    const [left, bottom] = site.label
    if (x >= left - 25 && x < left + 925 && z >= bottom - 100 && z <= bottom + 26) return site.id
    if (Math.hypot(...site.local(x, z)) < 75) return site.id
  }
  return kartasuraArea(x, z)?.id
}
