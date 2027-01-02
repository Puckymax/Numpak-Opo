// Simulation minutes in Solo. Distances are metres, pan follows the camera's
// right axis, and gain is linear. The values below are artistic mix levels.
const clamp = (x) => Math.max(0, Math.min(1, x))
function ramp(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function nearestSound(points, x, z, rightX, rightZ, radius) {
  let best = radius * radius,
    dx = 0,
    dz = 0
  for (const [u, v] of points) {
    const d = (u - x) ** 2 + (v - z) ** 2
    if (d < best) {
      best = d
      dx = u - x
      dz = v - z
    }
  }
  return {
    level: 1 - ramp(radius * 0.16, radius, Math.sqrt(best)),
    pan: (0.82 * (dx * rightX + dz * rightZ)) / Math.sqrt(best + 100),
  }
}

export function ambience({
  minute,
  rain = 0,
  water = 0,
  cabin = false,
  speed = 0,
  tyres = false,
  traffic = 0,
  trafficPan = 0,
  market,
  station,
  puddle = 0,
}) {
  const layers = []
  const day = ramp(275, 370, minute) * (1 - ramp(1050, 1160, minute))
  const dawn = day * (1 - ramp(420, 630, minute))
  const birds = (0.055 * day + 0.132 * dawn) * (1 - rain)
  const activity = ramp(240, 390, minute) * (1 - ramp(1110, 1310, minute))
  const rolling = tyres ? ramp(0.6, 13, Math.abs(speed)) * water : 0
  const add = (name, gain, pan = 0, rate = 1) => {
    if (gain > 0.002) layers.push({ name: 'alam-' + name, gain, pan, rate })
  }
  add('angin', 0.052 + 0.07 * rain, -0.12)
  add('burung', birds, 0.32)
  add('serangga', 0.139 * (1 - day) * (1 - rain), -0.31)
  add('lalu-lintas', 0.142 * traffic * (0.41 + 0.59 * activity), trafficPan)
  if (market) add('pasar', 0.25 * activity * market.level, market.pan)
  if (station) add('stasiun', 0.205 * (0.47 + 0.53 * activity) * station.level, station.pan)
  const heavy = ramp(0.25, 1, rain)
  add('gerimis', 0.22 * Math.sqrt(rain) * (1 - heavy))
  add('deras', 0.36 * heavy)
  if (cabin) add('kabin', 0.26 * Math.sqrt(rain))
  add('jalan-basah', rolling * (0.14 + 0.09 * puddle), 0, 0.81 + 0.45 * clamp(Math.abs(speed) / 24))
  return { layers, cabin, splash: rolling * puddle }
}

// Background traffic follows road width. Nearby vehicles pull the sound
// towards their side of the listener without requiring one source per car.
export function streetSound(road, cars, x, z, rightX, rightZ, ownBus) {
  let level = road.dist < 45 ? 0.52 * clamp(road.w / 12) * (1 - ramp(6, 45, road.dist)) : 0
  let balance = 0
  for (const car of cars) {
    if (car === ownBus || car.parts || !car.g.visible) continue
    const dx = car.g.position.x - x,
      dz = car.g.position.z - z
    const d2 = dx * dx + dz * dz
    if (d2 >= 1600) continue
    const weight = (64 / (64 + d2)) * (1 - d2 / 1600)
    balance += (weight * (dx * rightX + dz * rightZ)) / Math.sqrt(d2 + 4)
    level += weight
  }
  return { traffic: clamp(level), trafficPan: level ? (0.85 * balance) / level : 0 }
}

// Match the UVs of world.strip and the wetness threshold of wetSurface.
// CanvasTexture flips the vertical axis. Sample the nearest texel in RAM.
export function puddleAt(texels, road, x, z, water) {
  if (!water || !road.avenue || road.dist > road.w / 2) return 0
  const side = (z - road.v) * road.a - (x - road.u) * road.b
  const i = Math.floor(road.u * 8) & 255
  const j = Math.floor(256 * (0.5 + side / road.w)) & 255
  return ramp(0.415, 0.615, texels[i + 256 * j] / 255 - 0.19 * (1 - water))
}
