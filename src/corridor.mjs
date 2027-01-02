// Local OSM axes, in metres east and south. Gatot Subroto feeds the
// eastbound inner lane. Teuku Umar carries traffic away to the north.
function axis(x, z, dx, dz) {
  const n = Math.hypot(dx, dz),
    a = dx / n,
    b = dz / n
  return (d, s = 0) => [x + d * a - s * b, z + d * b + s * a, a, b]
}
export const gatot = axis(211.8, 21.3, 15.7, -59.7)
export const teuku = axis(352.7, 62.9, 25.3, -89.2)
export const inner = -2.05

// Teuku Umar turns away immediately beyond the main zebra. Use a
// quadratic tangent to both roads, indexed by metres along the curve.
export function exitPath(mainAt, lane) {
  const start = 344
  const [x, z, a, b] = mainAt(start, lane)
  const [u, v, p, q] = teuku(0, -1.65)
  const lead = ((u - x) * q - (v - z) * p) / (a * q - b * p)
  const cx = x + a * lead,
    cz = z + b * lead
  const end = (cx - u) * p + (cz - v) * q + lead
  const points = [[x, z, a, b]]
  const lengths = [0]
  for (let i = 1; i <= 64; i++) {
    const t = i / 64,
      k = 1 - t
    const tx = k * a + t * p,
      tz = k * b + t * q,
      n = Math.hypot(tx, tz)
    const nx = cx + lead * (p * t * t - a * k * k),
      nz = cz + lead * (q * t * t - b * k * k)
    points.push([nx, nz, tx / n, tz / n])
    lengths.push(lengths[i - 1] + Math.hypot(nx - points[i - 1][0], nz - points[i - 1][1]))
  }
  const length = lengths.at(-1)
  function at(d) {
    if (d <= 0) return mainAt(start + d * a, lane)
    if (d >= length) return teuku(end + d - length, -1.65)
    let i = 1
    while (lengths[i] < d) i++
    const f = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1])
    return points[i - 1].map((v, j) => v + (points[i][j] - v) * f)
  }
  return {
    start,
    at,
    length,
    scale: a,
    sweep: Array.from({ length: Math.ceil(length + 9) }, (_, i) => at(i)),
  }
}

// Hold a green for an approaching platoon or a departing BST, with a
// hard limit per cycle. Back-pressure only inhibits the affected lane.
export function linkCorridor(west, east) {
  const lanes = [-5.35, inner]
  const blocked = [false, false]
  const flow = {
    blocked(offset) {
      return blocked[offset < -3.5 ? 0 : 1]
    },
    extend: false,
    update(traffic) {
      blocked.fill(false)
      let moving = 0,
        stopped = 0,
        bus = false
      for (const c of traffic) {
        if (c.returnIn || c.branch || c.depart || c.spd <= 0 || c.X < west.X + 12 || c.X > east.X) continue
        const i = c.offset < -3.5 ? 0 : 1
        if (Math.abs(c.offset - lanes[i]) > 0.65) continue
        const tail = c.X - c.half
        if (tail < west.X + 25 && (c.lamps?.speed ?? c.spd) < 0.8) blocked[i] = true
        const speed = c.lamps?.speed ?? c.spd
        if (speed < 0.8) stopped++
        else if ((east.X - tail) / speed < 7) {
          moving++
          if (c.stops) bus = true
        }
      }
      flow.extend = bus || moving >= 2 || stopped >= 5 || blocked.some(Boolean)
    },
  }
  west.outbound = flow
  east.inbound = flow
  return flow
}
