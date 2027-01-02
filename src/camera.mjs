import { parkingEntry } from './foot.mjs'

// Follow the true 3D segment from subject to lens. A small clearance covers
// the near plane and thin sign panels even when both end points are clear.
export function cameraReach(world, x, y, z, dx, dy, dz, extra) {
  const length = Math.hypot(dx, dy, dz)
  const steps = Math.ceil(length / 0.095)
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      u = x + t * dx,
      h = y + t * dy,
      v = z + t * dz
    if (world.furniture.blocked(u, v, 0.155, h, 0.155) || world.blocked(u, v, 0.14) || (h < 2.94 && world.market?.door(u, v, .155)) || extra?.(u, h, v))
      return (i - 1) / steps
  }
  return 1
}

// Shorten immediately when obstructed, ease back out as the subject passes
// a post. Reset the spring on a teleport, a long pause or a camera change.
export function followDistance() {
  let last, px, pz, previous
  return (x, z, time, limit) => {
    const dt = time - last
    if (dt >= 0 && dt < 0.3 && Math.hypot(x - px, z - pz) < 2)
      limit = Math.min(limit, previous + (limit - previous) * (1 - Math.exp(-7 * dt)))
    last = time
    px = x
    pz = z
    previous = limit
    return limit
  }
}

// Keep the requested look direction. If a close wall would place the camera
// inside the vehicle, pull it up above the roof and check that path as well.
export function vehicleCamera(world) {
  const follow = followDistance()
  const recoverPitch = followDistance()
  return (lens, x, y, z, time, clearance, parked) => {
    let dx = lens.x - x,
      dy = lens.y - y,
      dz = lens.z - z
    // Orbit above a tall parked vehicle, keeping the requested zoom. Raise
    // immediately and ease down after clearing the roof. Test the new ray
    // against the shelter as well, since it can now intersect the canopy.
    if (parked) {
      const range = Math.hypot(dx, dz)
      const entry = parkingEntry(parked, x, z, dx, dz, 0.18)
      const pitch = Math.atan2(dy, range)
      const minimum = entry === Infinity ? pitch : Math.atan2(parked.roof + 0.18 - y, range * entry)
      const target = -recoverPitch(x, z, time, -Math.max(pitch, minimum))
      if (range > 0 && target > pitch + 1e-5) {
        const radius = Math.hypot(range, dy)
        const scale = (radius * Math.cos(target)) / range
        dx *= scale
        dz *= scale
        dy = radius * Math.sin(target)
        lens.set(x + dx, y + dy, z + dz)
      }
    }
    const ratio = follow(x, z, time, cameraReach(world, x, y, z, dx, dy, dz))
    if (ratio >= 1) return
    const near = Math.hypot(dx, dz) * ratio
    const rise = Math.max(dy * ratio, Math.max(0, clearance - near) * 1.35)
    const safe = cameraReach(world, x, y, z, dx * ratio, rise, dz * ratio)
    lens.set(x + dx * ratio * safe, y + rise * safe, z + dz * ratio * safe)
  }
}
