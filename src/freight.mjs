import paths from './freight-paths.json' with { type: 'json' }

// Metres along two connected OSM corridors. Preserve plan 1 prices and IDs.
export const hauls = [
  ['Gading', 'Solo Baru', 'Batik', 10, 1.2, 1, 390, 2045, 35000, 165],
  ['Kartasura', 'Kerten', 'Mebel', 10, 2.4, 0, 1270, 6950, 60000, 470],
  ['Solo Baru', 'Sukoharjo', 'Pasir', 11, 5, 1, 2045, 11105, 85000, 790],
  ['Sukoharjo', 'Nguter', 'Sembako', 10, 3.2, 1, 11105, 19490, 75000, 680],
  ['Nguter', 'Wonogiri', 'Kerikil', 11, 6, 1, 19490, 28840, 90000, 850],
].map(([from, to, goods, truck, tons, path, start, end, base, limit], id) => ({
  id,
  from,
  to,
  goods,
  truck,
  tons,
  path,
  start,
  end,
  base,
  limit,
  meters: end - start,
}))

export function freightPay(job, seconds, damage) {
  const timely = seconds <= job.limit ? 15000 : 0
  const condition = 100 - damage
  const care = condition * 200
  return {
    kind: 'freight',
    plan: 1,
    job: job.id,
    seconds,
    damage,
    condition,
    base: job.base,
    timely,
    care,
    total: job.base + timely + care,
    stars: Math.max(1, 4 + Number(!!timely) - Math.ceil(damage / 20)),
  }
}
export function validFreightReceipt(item) {
  const { job, seconds, damage } = item
  if (
    ![job, seconds, damage].every((n) => Number.isSafeInteger(n) && n >= 0) ||
    !hauls[job] ||
    damage > 100 ||
    damage % 10
  )
    return false
  if (seconds < Math.ceil(hauls[job].meters / 25) + 6) return false
  return Object.entries(freightPay(hauls[job], seconds, damage)).every(([k, v]) => item[k] === v)
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const roads = paths.map((points) => {
  const distances = [0]
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i],
      [u, v] = points[i - 1]
    distances.push(distances.at(-1) + Math.hypot(x - u, z - v))
  }
  return function at(d) {
    let lo = 0,
      hi = distances.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (distances[mid] < d) lo = mid
      else hi = mid
    }
    const [x, z] = points[lo],
      [u, v] = points[hi]
    const t = (d - distances[lo]) / (distances[hi] - distances[lo])
    return [x + (u - x) * t, z + (v - z) * t]
  }
})

// Average over the wheelbase at bends. The divided west corridor has
// separate carriageways. Align the truck with the loading side at the depot.
export function roadPose(job, meters, side = 0) {
  const at = roads[job.path],
    s = job.start + meters
  const [x, z] = at(s),
    [u, v] = at(s - 4),
    [p, q] = at(s + 4)
  const len = Math.hypot(p - u, q - v)
  const a = (p - u) / len,
    b = (q - v) / len
  const lane = job.path === 0 ? clamp((meters - 25) / 30, -1, 1) * 1.45 : 1.45
  return [(2 * x + u + p) / 4 + b * (side + lane), (2 * z + v + q) / 4 - a * (side + lane), a, b]
}
export function dynamics(tons) {
  const mass = 1 + tons / 7
  return { acc: 3.6 / mass, brake: 8 / mass, max: 24 - tons * 1.1 }
}
export const loadTime = 5,
  unloadTime = 3
export function freightService(account) {
  let current = null
  function start(job) {
    if (current || !job || hauls[job.id] !== job) return false
    current = {
      job,
      phase: 'pickup',
      time: 0,
      meters: 0,
      side: 0,
      speed: 0,
      elapsed: 0,
      damage: 0,
      lastHit: -Infinity,
    }
    return true
  }
  function impact(speed) {
    const c = current
    if (!c || c.phase !== 'drive' || Math.abs(speed) < 2 || c.time - c.lastHit < 2 || c.damage === 100)
      return false
    c.lastHit = c.time
    c.damage = Math.min(100, c.damage + (Math.abs(speed) >= 7 ? 20 : 10))
    return true
  }
  function action() {
    const c = current
    if (!c) return false
    if (c.phase === 'pickup') c.phase = 'loading'
    else if (c.phase === 'drive' && c.job.meters - c.meters <= 6 && Math.abs(c.speed) < 0.15) {
      c.phase = 'unloading'
      c.speed = 0
    } else return false
    c.elapsed = 0
    return true
  }
  // The driver controls acceleration, braking and lateral position. The
  // proposed pose is committed only after normal world collision checks.
  function advance(dt, gas, steer, emergency, blocked) {
    const c = current
    if (!c || !(dt > 0) || !Number.isFinite(dt)) return
    const { job } = c
    c.time += dt
    c.elapsed += dt
    if (c.phase === 'loading' && c.elapsed >= loadTime) {
      c.phase = 'drive'
      c.elapsed = 0
      return
    }
    if (c.phase === 'unloading' && c.elapsed >= unloadTime) {
      const slip = freightPay(job, Math.ceil(c.time), c.damage)
      account.credit(slip)
      current = null
      return slip
    }
    if (c.phase !== 'drive') return
    const spec = dynamics(job.tons)
    const remaining = job.meters - c.meters
    // Leave the last few metres to the driver, with a safety stop at the ramp.
    const limit = Math.min(spec.max, Math.sqrt(16 + remaining * spec.brake))
    const braking = emergency || gas < 0 || c.speed > limit
    const accel = braking ? -(emergency ? 1.6 : 1) * spec.brake : gas ? spec.acc : -0.98
    const speed = clamp(c.speed + accel * dt, 0, spec.max)
    const meters = Math.min(job.meters, c.meters + speed * dt)
    // Ease back toward the clear lane after lateral input. At a standstill
    // the truck cannot slide sideways, even when a direction key is held.
    const shift = dt * Math.min(speed * 0.38, 1.65)
    const side = steer ? clamp(c.side + steer * shift, -1.25, 1.25) : c.side - clamp(c.side, -shift, shift)
    const pose = roadPose(job, meters, side)
    if (speed && blocked?.(...pose)) {
      impact(speed)
      c.speed = 0
      return
    }
    c.side = side
    c.meters = meters
    if (meters >= job.meters) impact(speed)
    c.speed = meters >= job.meters ? 0 : speed
  }
  return {
    get current() {
      return current
    },
    start,
    action,
    advance,
    impact,
    cancel() {
      current = null
    },
  }
}
