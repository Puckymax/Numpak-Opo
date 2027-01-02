import { gatot, inner } from './corridor.mjs'
import { lampState, updateLamps } from './npc-lamps.mjs'

// Metres east/south in assets/solo.json. The last segment of Jl. Diponegoro
// meets Slamet Riyadi at the shared OSM node. Traffic keeps left.
const [x0, z0] = [211.8, 21.3]
const length = Math.hypot(37.1, 143.2)
const a = -37.1 / length,
  b = 143.2 / length
export const lane = -5.35
export const mergeX = 222
export const incoming = (d, s = 0) => [x0 + a * d - b * s, z0 + b * d + a * s, a, b]

// Rounded curb in the Diponegoro frame. The pavement is on the inside
// of this radius. Its tangent ends overlap the two asphalt strips.
export const corner = { d: -10.5, s: -7.94, radius: 3.96 }

// Negative distance is upstream of the painted line. Intersect the two
// lane tangents and sample a quarter turn by arc length, not by frame.
export function turnPath(mainAt, right = false) {
  const approach = right ? gatot : incoming
  const target = right ? inner : lane
  const [, , a, b] = approach(0)
  const radius = right ? 9.4 : 6.7
  const inset = right ? 1.35 : -1.85
  const [x, z] = approach(0, inset)
  const [u, v, p, q] = mainAt(mergeX, target)
  const start = ((u - x) * q - (v - z) * p) / (a * q - b * p) - radius
  const stop = right ? -15.5 : start - 2.55
  const run = start - stop
  const [sx, sz] = approach(start, inset)
  const points = [[sx, sz, a, b]],
    offsets = [run]
  const count = 64
  for (let i = 1; i <= count; i++) {
    const t = i / count,
      k = 1 - t
    const dx = radius * a,
      dz = radius * b
    const fx = k * dx + t * (u - sx - dx),
      fz = k * dz + t * (v - sz - dz)
    const norm = Math.hypot(fx, fz)
    const next = [
      sx + 2 * k * t * dx + t * t * (u - sx),
      sz + 2 * k * t * dz + t * t * (v - sz),
      fx / norm,
      fz / norm,
    ]
    const prev = points[i - 1]
    offsets.push(offsets[i - 1] + Math.hypot(next[0] - prev[0], next[1] - prev[1]))
    points.push(next)
  }
  const end = offsets[count]
  function at(distance) {
    if (distance <= run) return approach(stop + distance, inset)
    if (distance >= end) return mainAt(mergeX + (distance - end) * p, target)
    let i = 1
    while (offsets[i] < distance) i++
    const f = (distance - offsets[i - 1]) / (offsets[i] - offsets[i - 1])
    return points[i - 1].map((value, j) => value + f * (points[i][j] - value))
  }
  const sweep = Array.from({ length: Math.ceil(end + 5) }, (_, i) => at(i))
  return { stop, end, at, sweep, target }
}

// Stop on red even when the nearby main zebra is already clear. A vehicle
// past the line retains the intersection until the rear clears the turn.
export function junction(mainAt, dual = false) {
  let south = false,
    lastSouth = true
  const gate = { at: () => mainAt(212, 7), inProgress: false, trainWaiting: false }
  const right = dual
    ? {
        path: turnPath(mainAt, true),
        at: gatot,
        gate,
        get light() {
          return south && !gate.trainWaiting ? aspect() : 2
        },
      }
    : null
  function aspect() {
    return phase === 'go' ? 0 : phase === 'amber' ? 1 : 2
  }
  const path = turnPath(mainAt)
  let phase = 'main',
    elapsed = 0,
    quiet = 0
  const walkers = [
    { dir: 1, d: -10.2, s: -5.3, speed: 1.39 },
    { dir: -1, d: -11.1, s: 5.3, speed: 1.61 },
  ]
  const side = {
    path,
    walkers,
    right,
    at: incoming,
    get phase() {
      return phase
    },
    get light() {
      return south ? 2 : aspect()
    },
    blocks(x, z, r) {
      return walkers.some(
        (w) => Math.hypot(x - x0 - a * w.d + b * w.s, z - z0 - b * w.d - a * w.s) < r + 0.36,
      )
    },
    // The parallel footpath receives its own crossing during main green.
    // Start only once per cycle. Never restart the main light over a turn.
    update(dt, ready, mainLight, traffic, px, pz, r) {
      let northQueue = false,
        southQueue = false,
        committed = false
      for (const c of traffic) {
        if (!c.branch || c.returnIn) continue
        if (c.branch.entered) committed = true
        else if (c.branch.d > -21) {
          if (c.right) southQueue = !gate.trainWaiting && !side.flow?.blocked(inner)
          else northQueue = !side.flow?.blocked(lane)
        }
      }
      for (const w of walkers) {
        const dx = px - x0 - a * w.d + b * w.s,
          dz = pz - z0 - b * w.d - a * w.s
        const blocked = r !== null && Math.hypot(dx, dz) < r + 0.62 && (dz * a - dx * b) * w.dir >= 0
        w.walking = !blocked && w.s * w.dir < 5.3 && (mainLight === 0 || Math.abs(w.s) < 5.3)
        if (w.walking) w.s = w.dir * Math.min(5.3, w.dir * w.s + dt * w.speed)
      }
      const busy = walkers.some((w) => Math.abs(w.s) < 5.3)
      function change(next) {
        phase = next
        elapsed = quiet = 0
      }
      if (phase === 'main') {
        if (!ready) return false
        south = southQueue && (!northQueue || !lastSouth)
        if ((!northQueue && !southQueue) || busy) {
          resetWalkers()
          return false
        }
        lastSouth = south
        change('clear')
      }
      elapsed += dt
      if (phase === 'clear' && elapsed >= 1) change(ready && !busy ? 'go' : 'drain')
      if (phase === 'go') {
        quiet = (south ? southQueue : northQueue) ? 0 : quiet + dt
        if (elapsed >= 11 || quiet > 1.6) change('amber')
      } else if (phase === 'amber' && elapsed >= 2) change('drain')
      if (phase === 'drain' && !committed && elapsed >= 1.5 && ready) {
        change('main')
        resetWalkers()
        return false
      }
      return true
    },
  }
  function resetWalkers() {
    for (const w of walkers) if (w.dir * w.s >= 5.3) w.dir *= -1
  }
  return side
}

export function arrive(car, d) {
  car.branch = { d, entered: false, speed: d < -25 ? car.spd : 0 }
  car.offset = -1000 // Separate from all longitudinal lanes until the merge.
  car.returnIn = 0
  car.lamps = lampState()
}

export function follow(speed, limit, room, dt, acceleration = 2.1, wet = 0) {
  const desired = Math.min(limit, Math.sqrt(Math.max(0, (5.6 - wet * 1.2) * room)))
  const next = Math.min(desired, speed + acceleration * (1 - wet * 0.18) * dt)
  return Math.min(room, next * dt)
}

// Project the full parked/player footprint onto the current tangent.
// For steep approaches map X alone cannot represent braking distance.
function obstacle(pose, body, car) {
  const [x, z, tx, tz] = pose
  const dx = body.x - x,
    dz = body.z - z
  const ahead = dx * tx + dz * tz
  if (ahead < 0) return Infinity
  const c = Math.abs(tx * Math.sin(body.angle) + tz * Math.cos(body.angle))
  const s = Math.abs(tz * Math.sin(body.angle) - tx * Math.cos(body.angle))
  const across = Math.abs(dz * tx - dx * tz)
  if (across > body.width * c + body.half * s + (car.half > 1 ? 1.24 : 0.69)) return Infinity
  return Math.max(0, ahead - body.half * c - body.width * s - car.half - 0.85)
}

export function advanceBranch(side, car, traffic, dt, player, parked, wet = 0) {
  const state = car.branch
  const { path } = side
  const lane = path.target
  const pose = path.at(state.d)
  let room = Infinity,
    free = true
  for (const other of traffic) {
    if (other === car || other.returnIn) continue
    if (other.branch) {
      if (!!other.right !== !!car.right) continue
      if (other.branch.d > state.d)
        room = Math.min(room, other.branch.d - state.d - car.half - other.half - 1.4)
      if (other.branch.entered) free = false
    } else if (car.right && other.offset > 0 && other.X - other.half < 216 && other.X + other.half > 205) {
      free = false
    } else if (Math.abs(other.offset - lane) < 0.65) {
      // Do not cut off a committed BST or enter behind a stationary queue.
      const gap = other.X - mergeX - other.half - car.half
      if (other.X + other.half > 202 && gap < 3.2) free = false
      if (other.X >= mergeX) room = Math.min(room, path.end - state.d + gap - 1.3)
    }
  }
  for (const body of [player, parked]) {
    if (!body) continue
    room = Math.min(room, obstacle(pose, body, car))
    if (!state.entered && Math.abs(body.x - mergeX) < 22) {
      // Sample the swept path before committing. Include the receiving lane.
      for (const [x, z] of path.sweep) {
        if (Math.hypot(body.x - x, body.z - z) < body.half + (car.half > 1 ? 1.45 : 1)) {
          free = false
          break
        }
      }
    }
  }
  const line = -state.d - car.half - 0.45
  if (!state.entered && (side.light !== 0 || side.flow?.blocked(lane) || !free)) room = Math.min(room, line)
  room = Math.max(0, room)
  // Approach at urban speed, slow to 15 km/h through the curve.
  const limit = Math.min(car.spd, Math.sqrt((4.2 - wet * 0.65) ** 2 + Math.max(0, line) * (4.8 - wet)))
  const travel = follow(state.speed, limit, room, dt, car.half > 1 ? 1.95 : 2.45, wet)
  if (dt > 0) state.speed = travel / dt
  state.d += travel
  if (travel > 0 && travel > line) state.entered = true
  updateLamps(car.lamps, dt, state.speed, room, false, state.d > -30 ? (car.right ? 1 : -1) : 0)
  if (side.gate && state.entered) side.gate.inProgress = state.d < path.end
  const point = path.at(state.d)
  car.X = point[0]
  if (state.d >= path.end) {
    car.X = mergeX + (state.d - path.end) * point[2]
    car.offset = lane
    car.branch = null
  }
  return point
}

// Keep longitudinal occupancy until the rear is clear of Slamet Riyadi.
// Drivers behind can then continue even when the exit is backed up.
export function advanceExit(path, car, traffic, dt, player, parked, wet) {
  const state = car.depart
  const pose = path.at(state.d)
  let room = Infinity
  for (const other of traffic) {
    if (other.depart?.d > state.d)
      room = Math.min(room, other.depart.d - state.d - car.half - other.half - 1.4)
  }
  for (const body of [player, parked]) {
    if (body) room = Math.min(room, obstacle(pose, body, car))
  }
  const limit = state.d < path.length ? 4.2 - wet * 0.65 : car.spd
  const step = follow(car.lamps.speed, limit, Math.max(0, room), dt, 2.1, wet)
  state.d += step
  updateLamps(car.lamps, dt, dt ? step / dt : 0, room, false, state.d < path.length ? -1 : 0)
  car.X = path.start + state.d * path.scale
  if (state.d > path.length + car.half) car.offset = -1000
  return path.at(state.d)
}

export function exitBlocked(path, car, traffic, player, parked) {
  for (const other of traffic)
    if (other.depart && other.depart.d < path.length + other.half + car.half + 2) return true
  for (const body of [player, parked]) {
    if (!body || Math.abs(body.x - 353) > 24) continue
    for (const [x, z] of path.sweep) if (Math.hypot(x - body.x, z - body.z) < body.half + 1.55) return true
  }
  return false
}
