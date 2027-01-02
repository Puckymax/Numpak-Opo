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
