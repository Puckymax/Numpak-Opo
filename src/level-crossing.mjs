// Each crossing is located on the track by arc length. The train occupies
// [front - trainLength, front] regardless of which cab the driver is using.
import { trainLength } from './transit-sim.mjs'

export function levelCrossing(rail, [x, z, width, a, b]) {
  const s = rail.project(x, z).s
  const [u, v] = rail.at(s - 2),
    [p, q] = rail.at(s + 2)
  const skew = Math.max(0.35, Math.abs(a * (q - v) - b * (p - u)) / Math.hypot(p - u, q - v))
  const setback = (3.9 + (width * 0.5 * Math.abs(a * (p - u) + b * (q - v))) / 4) / skew
  const clearance = width / (2 * skew) + 3
  let amount = 0,
    warning = false
  return {
    x,
    z,
    width,
    a,
    b,
    s,
    setback,
    get amount() {
      return amount
    },
    get warning() {
      return warning
    },
    update(dt, motion) {
      const gap = (s - motion.nose) * motion.direction
      warning = gap > -trainLength - clearance && gap < Math.max(65, motion.speed * 8) + clearance
      amount = Math.min(1, Math.max(0, amount + (warning ? dt / 3 : -dt / 2)))
    },
    stopsVehicle(px, pz, nx, nz, halfLength, halfWidth, yaw) {
      if (amount < 0.42 || Math.abs(px - x) > 50 || Math.abs(pz - z) > 50) return false
      // Project the vehicle footprint onto the road. Allow a vehicle already
      // crossing when the lights change to clear the rails in either direction.
      const old = Math.abs((px - x) * a + (pz - z) * b)
      const next = Math.abs((nx - x) * a + (nz - z) * b)
      if (next >= old || old < setback) return false
      const forward = Math.abs(Math.sin(yaw) * a + Math.cos(yaw) * b)
      const side = Math.abs(Math.cos(yaw) * a - Math.sin(yaw) * b)
      return (
        next < setback + 0.48 + forward * halfLength + side * halfWidth &&
        Math.abs((nz - z) * a - (nx - x) * b) < width * 0.5 + side * halfLength + forward * halfWidth
      )
    },
    blocks(px, pz, r) {
      if (amount < 0.42) return false
      const along = Math.abs((px - x) * a + (pz - z) * b)
      const across = Math.abs((pz - z) * a - (px - x) * b)
      return Math.abs(along - setback) < r + 0.13 && across < width * 0.5 + r
    },
  }
}
