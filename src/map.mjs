import batara from './batara-data.json' with { type: 'json' }
import { wonogiriStrips } from './wonogiri-layout.mjs'
import { southStrips } from './sukoharjo-layout.mjs'
import { kartasuraShortcut } from './kartasura-layout.mjs'
import { inHeritage } from './heritage-layout.mjs'
import { inPasar } from './pasar-layout.mjs'

// Metres east and south of 110.82 E, 7.57 S. Overlapping rectangles keep
// collision margins on the outside edge, never across an internal seam.
const corridor = [...southStrips,...wonogiriStrips]
export const footprint = [
  [-10380, -3250, -7400, -660], // Kartasura overlaps the two Ahmad Yani carriageways
  [-7780, -1900, -2700, -720], // overlap the Samratulangi seam
  [-2830, -2160, -980, -210], // Manahan and Purwosari
  [-2830, -1960, 1090, -210], // across to Balapan
  [-2830, -880, 2110, -210],
  [-1100, -880, 2110, 770], // Sudiroprajan, including the join to Sangkrah
  [0, -880, 2110, 870],
  [0, 230, 1210, 1800], // Keraton and Gading
  ...corridor,
  ...batara.bounds,
  // Span only the common width, so position margins remain at outside corners.
  [0, 1700, 1130, 1900],
  ...corridor.slice(1).map(([left, z, right], i) =>
    [Math.max(left, corridor[i][0]), z-100, Math.min(right, corridor[i][2]), z+100]),
]
export function inCity(x, z, margin = 5) {
  return footprint.some(([left, top, right, bottom]) =>
    x >= left + margin && x <= right - margin && z >= top + margin && z <= bottom - margin)
}

export const overview = { x: -4100, z: -720, width: 12960, height: 5440 }
export function mapPoint(x, y) {
  return [overview.x + (x - 0.5) * overview.width, overview.z + (y - 0.5) * overview.height]
}

// Landmark footprints span several streets. A pointer rounded to a CSS pixel
// can miss the short access road, especially in portrait. Select the forecourt
// for clicks on a landmark label or marker.
export function stationShortcut(x, z) {
  if (x < -7700) return kartasuraShortcut(x,z)
  if (inHeritage(x,z) || (x >= -7180 && x <= -6510 && z >= -1840 && z <= -1740)) return 'heritage'
  if (inPasar(x,z) || (x >= 1210 && x <= 1675 && z >= -145 && z <= -20)) return 'pasarGede'
  for (const { id, label: [left, bottom] } of palaceStops)
    if (x >= left - 26 && x <= left + 510 && z >= bottom - 62 && z <= bottom + 26) return id
  // On a narrow phone a pixel spans about 50 m, enough to cross the
  // boundary between the northern square and the palace.
  const north = palaceStops[0]
  const [nx,nz] = palacePoint(north.x,north.z)
  if (Math.hypot(x-nx,z-nz)<36) return north.id
  const area = palaceArea(x, z)
  if (area) return area.id
  if (inStadium(x, z) || (x >= -1710 && x <= -1430 && z >= -1610 && z <= -1540))
    return 'manahan'
  if (Math.hypot(x - 1804, z - 620) <= 35 || (x >= 1660 && x <= 1920 && z >= 710 && z <= 765))
    return 'soloKota'
  if (Math.hypot(x + 2640, z + 925) <= 40 || (x >= -2760 && x <= -2480 && z >= -1052 && z <= -950))
    return 'purwosari'
  if (Math.hypot(x - 156, z + 1421) <= 47 || (x >= -15 && x <= 360 && z >= -1355 && z <= -1272))
    return 'balapan'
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

// Solo Balapan. Origin at the portico, +x parallel to the tracks, +z toward Monginsidi.
const slope = Math.atan2(-51.4, 246.3)
export const balapanAxis = [Math.cos(slope), Math.sin(slope)]
export function balapanPoint(x, z) {
  const [u, v] = balapanAxis
  return [155.8 + u * x - v * z, -1420.8 + v * x + u * z]
}

export function balapanLocal(x, z) {
  const [u, v] = balapanAxis
  return [u * (x - 155.8) + v * (z + 1420.8), u * (z + 1420.8) - v * (x - 155.8)]
}
export function atBalapan(x, z) {
  const [along, across] = balapanLocal(x, z)
  return along >= -156 && along <= 135 && across > -98 && across <= 24
}
export function onBalapanApron(x, z) {
  const [along, across] = balapanLocal(x, z)
  return along >= -155 && along <= 96 && across >= -26.4 && across <= -23.8
}

// Manahan. The pitch and the two access roads share the frame in manahan.py.
export const stadiumAxis = [Math.cos(.557), Math.sin(.557)]
export function stadiumPoint(x, z) {
  const [u, v] = stadiumAxis
  return [-1525 + u * x - v * z, -1584 + v * x + u * z]
}

export function stadiumLocal(x, z) {
  const [u, v] = stadiumAxis
  const dx = x + 1525, dz = z + 1584
  return [u * dx + v * dz, u * dz - v * dx]
}

export function inStadium(x, z) {
  const [along, across] = stadiumLocal(x, z)
  return Math.abs(along) < 110 && Math.abs(across) < 146
}

// Local metres parallel to the southern edge of Alun-Alun Utara, as in keraton.py.
const norm = Math.hypot(1, .3)
export const palaceAxis = [1 / norm, .3 / norm]
export function palacePoint(x, z) {
  const [u, v] = palaceAxis
  return [810 + u * x - v * z, 795 + v * x + u * z]
}
export function palaceLocal(x, z) {
  const [u, v] = palaceAxis
  return [u * (x - 810) + v * (z - 795), u * (z - 795) - v * (x - 810)]
}

// Forecourts are on the street side of the gates. Direction is local +/-Z.
export const palaceStops = [
  { id: 'alunUtara', name: 'Alun-Alun Utara', x: 74, z: -200, dir: 1, label: [781, 532] },
  { id: 'keraton', name: 'Keraton Surakarta', x: 74, z: -7, dir: 1, label: [665, 924] },
  { id: 'alunSelatan', name: 'Alun-Alun Selatan', x: 45, z: 675, dir: -1, label: [456, 1372] },
]

export function palaceArea(x, z) {
  if (x < 400 || x > 1160 || z < 350 || z > 1550) return
  const [u, v] = palaceLocal(x, z)
  if (u >= -22 && u <= 172 && v >= -415 && v < -181) return palaceStops[0]
  if (u >= 0 && u <= 145 && v >= -181 && v < 295) return palaceStops[1]
  if (u >= -30 && u <= 130 && v >= 460 && v < 725) return palaceStops[2]
}
