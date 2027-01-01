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
    if (world.furniture.blocked(u, v, 0.155, h, 0.155) || world.blocked(u, v, 0.14) || extra?.(u, h, v))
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
  return (lens, x, y, z, time, clearance) => {
    const dx = lens.x - x,
      dy = lens.y - y,
      dz = lens.z - z
    const ratio = follow(x, z, time, cameraReach(world, x, y, z, dx, dy, dz))
    if (ratio >= 1) return
    const near = Math.hypot(dx, dz) * ratio
    const rise = Math.max(dy * ratio, Math.max(0, clearance - near) * 1.35)
    const safe = cameraReach(world, x, y, z, dx * ratio, rise, dz * ratio)
    lens.set(x + dx * ratio * safe, y + rise * safe, z + dz * ratio * safe)
  }
}
