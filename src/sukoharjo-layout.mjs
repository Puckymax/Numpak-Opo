import { place } from './place.mjs'

// Same four OSM clipping rectangles as sukoharjo.py, in metres east and south.
export const southStrips = [
  [-740, 1800, 1130, 4700],
  [-510, 4700, 1480, 7200],
  [560, 7200, 2170, 10100],
  [1480, 10100, 3020, 12900],
]

// South points right in this long, narrow map. Keep the city map at its
// original scale and put both rendering and touch in this coordinate frame.
export const southView = { x: 1130, z: 7150, width: 12960, height: 5440 }
export function southPoint(u, v) {
  return [southView.x - (v - 0.5) * southView.height, southView.z + (u - 0.5) * southView.width]
}

// Label coordinates are in the rotated map. Local +z points at the street.
export const mall = place('parkMall', 'The Park Solo Baru', -369, 3256, 0.09, [0, 34.6], [1560, 4920])
export const jamu = place('jamu', 'Patung Jamu Gendong', 1173.5, 8476.7, -1.89, [0, 18], [6200, 1910])
export const pasar = place('pasarSukoharjo', 'Pasar Ir. Soekarno', 2338, 12044, -1.914, [0, 17], [9340, 704])
export const alun = place(
  'satyaNegara',
  'Alun-Alun Satya Negara',
  2275,
  12432,
  -Math.PI + 0.115,
  [0, 12],
  [9920, 2770],
)
export const southStops = [mall, jamu, pasar, alun]

export function southArea(x, z) {
  if (z < 3000) return
  for (const site of southStops) {
    if (Math.abs(site.z - z) > 150) continue
    const [u, v] = site.local(x, z)
    if (site === jamu && Math.hypot(u, v) < 39) return site
    if (site === mall && Math.abs(u) < 80 && v > -130 && v < 41) return site
    if (site === pasar && Math.abs(u) < 44 && v > -62 && v < 28) return site
    if (site === alun && Math.abs(u) < 80 && v > -122 && v < 23) return site
  }
}

export function southPin(site) {
  const [x, z] = site.at(0, 0)
  return [southView.width / 2 + z - southView.z, southView.height / 2 + southView.x - x]
}
export function southShortcut(u, v) {
  const x = u * southView.width,
    y = v * southView.height
  for (const site of southStops) {
    const [l, b] = site.label
    if (x >= l - 50 && x <= l + site.name.length * 115 && y >= b - 260 && y <= b + 75) return site.id
    const [a, c] = southPin(site)
    if (Math.hypot(x - a, y - c) < 170) return site.id
  }
}
