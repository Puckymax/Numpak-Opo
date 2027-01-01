// Axes match the train: metres behind the leading cab, and metres to its right.
import { coachPitch, trainLength } from './transit-sim.mjs'

export const doorOffset = 5.98
const doors = [0, 1, 2].flatMap((i) => [-1, 1].map((sign) => (i + 0.5) * coachPitch + sign * doorOffset))
const center = trainLength / 2
export function platformAt(rail, station) {
  const [x, z] = rail.at(station.s)
  const [u, v] = rail.at(station.s - center)
  const length = Math.hypot(x - u, z - v)
  const a = (x - u) / length,
    b = (z - v) / length
  function at(back, side = 2.53) {
    return [x - a * back - b * side, z - b * back + a * side]
  }
  function sample(px, pz) {
    const back = (x - px) * a + (z - pz) * b
    const side = (pz - z) * a - (px - x) * b
    const d = Math.abs(back - center)
    const deck = d <= 26 && side >= 1.58 && side <= 5.2
    const steps = d > 26 && d < 28.42 && side >= 1.8 && side <= 5.04
    const height = deck ? 1.12 : steps ? 0.15 * Math.ceil((28.42 - d) / 0.346) : 0
    const door = doors.reduce((l, r) => (Math.abs(l - back) < Math.abs(r - back) ? l : r))
    const nearDoor = deck && Math.abs(door - back) <= 1.72 && side <= 3.65
    const exit = at(center + Math.sign(back - center || 1) * 28.7, 2.72)
    const target = deck ? at(door) : exit
    const furniture =
      deck &&
      ((side > 3.54 && [-22.15, 0, 20].some((p) => Math.abs(back - center - p) < 1.7)) ||
        (Math.abs(side - 4.49) < 0.45 &&
          [-24, -17, -10, -3, 4, 11, 18, 25].some((p) => Math.abs(back - center - p) < 0.43)) ||
        (Math.abs(side - 3.258) < 0.5 &&
          [-19, -8, 6, 14, 23].some((p) => Math.abs(back - center - p) < 0.45)))
    return { station, back, side, deck, steps, height, nearDoor, door, target, exit, furniture }
  }
  return { station, at, sample, heading: Math.atan2(-a, -b), center: at(center, 3) }
}

export const footRadius = 0.29
export const walkSpeed = 1.85,
  runSpeed = 4.85
export function stride(forward, right, yaw, run) {
  const size = Math.hypot(forward, right)
  const pace = (run ? runSpeed : walkSpeed) / Math.max(1, size)
  return [
    (right * Math.cos(yaw) - forward * Math.sin(yaw)) * pace,
    (-forward * Math.cos(yaw) - right * Math.sin(yaw)) * pace,
  ]
}

// Oriented footprint keeps entry distance independent of vehicle length and heading.
export function clearance(vehicle, x, z) {
  const dx = x - vehicle.x,
    dz = z - vehicle.z
  const c = Math.cos(vehicle.angle),
    s = Math.sin(vehicle.angle)
  return Math.hypot(
    Math.max(0, Math.abs(dx * c - dz * s) - vehicle.width),
    Math.max(0, Math.abs(dx * s + dz * c) - vehicle.half),
  )
}

// Clip a horizontal segment to the parked footprint in vehicle-local axes.
// Return the first contact as a fraction of the segment, or Infinity on a miss.
export function parkingEntry(vehicle, x, z, dx, dz, margin) {
  const c = Math.cos(vehicle.angle),
    s = Math.sin(vehicle.angle)
  const u = x - vehicle.x,
    v = z - vehicle.z
  let enter = 0,
    leave = 1
  function clip(origin, delta, extent) {
    const bound = extent + margin
    if (Math.abs(delta) < 1e-9) return Math.abs(origin) <= bound
    const start = (-bound - origin) / delta,
      end = (bound - origin) / delta
    enter = Math.max(enter, Math.min(start, end))
    leave = Math.min(leave, Math.max(start, end))
    return enter <= leave
  }
  return clip(u * c - v * s, dx * c - dz * s, vehicle.width) &&
    clip(u * s + v * c, dx * s + dz * c, vehicle.half)
    ? enter
    : Infinity
}

export function exitPoint(vehicle, free, curbFirst = false) {
  const { x, z, angle, width, half } = vehicle
  const c = Math.cos(angle),
    s = Math.sin(angle)
  for (const end of [0, -0.52, 0.52, -1, 1]) {
    for (const sign of curbFirst ? [-1, 1] : [1, -1]) {
      const side = sign * (width + 0.72)
      const u = x + c * side + s * half * end,
        v = z - s * side + c * half * end
      if (free(u, v)) return [u, v]
    }
  }
  for (const sign of [1, -1]) {
    const u = x + s * sign * (half + 0.72),
      v = z + c * sign * (half + 0.72)
    if (free(u, v)) return [u, v]
  }
  return null
}
