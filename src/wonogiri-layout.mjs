import { place } from './place.mjs'

// The clipping strips in wonogiri.py, in metres east and south of Solo.
export const wonogiriStrips = [
  [1900, 12900, 4100, 14300],
  [3150, 14300, 5350, 16100],
  [4100, 16100, 6500, 18100],
  [5100, 18100, 7540, 19800],
  [6360, 19800, 8390, 22400],
  [6800, 22400, 9490, 24000],
  [7750, 24000, 10400, 25300],
  [9180, 25300, 12600, 26330],
  [10000, 26330, 13000, 28000],
]

// Rotate the SE highway into the wide map. Canvas and pointer use inverse rotations.
const rotation = Math.atan2(14565, 9416)
export const wonogiriView = { x: 7000, z: 20100, width: 21000, height: (21000 * 5440) / 12960, rotation }
const { x, z, width, height } = wonogiriView
const a = Math.cos(rotation),
  b = Math.sin(rotation)
export function wonogiriPoint(u, v) {
  const i = (u - 0.5) * width,
    j = (v - 0.5) * height
  return [x + a * i - b * j, z + b * i + a * j]
}
export function projectWonogiri(u, v) {
  return [width / 2 + a * (u - x) + b * (v - z), height / 2 - b * (u - x) + a * (v - z)]
}

// Local origins face the road or the public concourse at the front of each OSM site.
export const nguter = place('nguter', 'Pasar Nguter', 6389, 19369, 0.725, [0, 12.2], [8140, 2810])
export const terminalGiri = place(
  'terminalGiri',
  'Terminal Giri Adipura',
  8512,
  24606,
  -Math.PI + 0.04,
  [0, 41.2],
  [11900, 7130],
)
export const pasarKota = place(
  'pasarWonogiri',
  'Pasar Wonogiri',
  11345,
  27197,
  -Math.PI + 0.214,
  [0, 12.2],
  [17630, 6120],
)
export const giriKrida = place(
  'giriKrida',
  'Alun-Alun Giri Krida Bakti',
  11683,
  26995,
  -Math.PI + 0.08,
  [0, 12.5],
  [15620, 2410],
)
export const wonogiriStops = [nguter, terminalGiri, pasarKota, giriKrida]

export function wonogiriArea(x, z) {
  if (z < 19000) return
  for (const site of wonogiriStops) {
    if (Math.abs(site.z - z) > 170) continue
    const [u, v] = site.local(x, z)
    if (site === terminalGiri && Math.abs(u) < 88 && v >= -55 && v < 80) return site
    if (site === giriKrida && Math.abs(u) < 30 && v >= -103 && v < 26) return site
    if (site === nguter && Math.abs(u) < 48 && v >= -85 && v < 26) return site
    if (site === pasarKota && Math.abs(u) < 45 && v >= -125 && v < 27) return site
  }
}

export function wonogiriShortcut(u, v) {
  const x = u * width,
    y = v * height
  for (const site of wonogiriStops) {
    const [l, d] = site.label
    if (x >= l - 70 && x <= l + site.name.length * 174 && y >= d - 340 && y <= d + 90) return site.id
    const [i, j] = projectWonogiri(...site.at(0, 0))
    if (Math.hypot(x - i, y - j) < 198) return site.id
  }
}
