import { busDoors, busLane, stopCenter } from './bus-sim.mjs'

// Local spatial buckets keep collision tests independent of the whole map.
// Objects on cell boundaries are filed in both cells.
export function neighbourhoodIndex(size = 16) {
  const cells = new Map()
  const key = (x, z) => x * 65536 + z
  const bin = (x) => Math.floor(x / size)
  function visit(x, z, u, v, fn) {
    for (let a = bin(x); a <= bin(u); a++)
      for (let b = bin(z); b <= bin(v); b++) if (fn(key(a, b))) return true
    return false
  }
  function insert(c) {
    visit(c.x, c.z, c.u, c.v, (k) => {
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(c)
    })
  }
  function circle(x, z, r, h = 6) {
    insert({ x: x - r, z: z - r, u: x + r, v: z + r, cx: x, cz: z, r, h })
  }
  // Oriented rectangle in the street frame. Index its enclosing world-space box.
  function rectangle(cx, cz, a, b, width, depth, h, bottom = 0) {
    const ex = Math.abs(a) * width + Math.abs(b) * depth
    const ez = Math.abs(b) * width + Math.abs(a) * depth
    insert({ x: cx - ex, z: cz - ez, u: cx + ex, v: cz + ez, cx, cz, a, b, width, depth, h, bottom })
  }
  function hits(x, z, r, test) {
    return visit(x - r, z - r, x + r, z + r, (k) => cells.get(k)?.some(test))
  }
  return {
    insert,
    circle,
    rectangle,
    hits,
    blocked: (x, z, r, y = 0, margin = 0) =>
      hits(x, z, r, (c) => {
        if (y - margin >= c.h || y + margin < (c.bottom ?? 0)) return false
        const dx = x - c.cx,
          dz = z - c.cz
        if (c.r !== undefined) return dx * dx + dz * dz < (r + c.r) ** 2
        const u = Math.max(0, Math.abs(dx * c.a + dz * c.b) - c.width)
        const v = Math.max(0, Math.abs(dz * c.a - dx * c.b) - c.depth)
        return u * u + v * v < r * r
      }),
  }
}

// Match corridor.js streetPoint and the actual tiers, including the two entry gaps.
// The south frontage faces north, so depth increases away from the road.
export function museumCourtyard(index, mainAt) {
  const block = (side, d, w, depth, h) => {
    const [x, z, a, b] = mainAt(-595, side)
    index.rectangle(x + a * d, z + b * d, a, b, w, depth, h)
  }
  block(15.475, 0, 4, 0.625, 0.37)
  block(15.355, 0, 3.8, 0.445, 2.25)
  for (const s of [-1, 1]) {
    block(15.37, s * 19, 12, 0.17, 0.66)
    block(15.2, s * 19, 12, 0.053, 1.233)
    for (let j = 8; j <= 30; j += 2) block(15.33, s * j, 0.13, 0.27, 1.43)
  }
  for (const [r, height] of [
    [1.55, 0.32],
    [1.27, 0.67],
    [0.94, 3.43],
    [1.12, 3.64],
    [0.8, 3.95],
    [0.53, 4.37],
    [0.297, 5.03],
  ])
    block(20.1, 0, r, r, height)
}

// Shelters are walkable, but vehicles must leave the waiting area and the
// path behind it clear, even when the crowd is culled or between walkers.
// Use the same frame as the shelter mesh. Compare on both pairs of axes
// so a bumper or mirror cannot clip a post when the centre is still clear.
export function shelterParking(stops, mainAt, furniture, serviceStops = []) {
  const areas = stops.map(([X, S]) => {
    const [x, z, a, b] = mainAt(X, S)
    const fixtures = new Set()
    // Nearby planters, lamp posts and trees can flank the middle door.
    furniture.hits(x, z, 9, (c) => {
      if (c.r && Math.hypot(c.cx - x, c.cz - z) <= 9) fixtures.add(c)
    })
    const zones = [[0, 0, 3.5, 1.45]]
    if (S < 0) zones.push([0, 1.59, 9, 0.78]) // walkers at S = -10.54
    return { x, z, a, b, side: Math.sign(S), fixtures: [...fixtures], zones }
  })
  // Use the bus frame, not the shelter frame. The middle door is beyond
  // the canopy and the passenger takes a final 38 cm step towards the rear.
  for (const stop of serviceStops) {
    const [x, z, a, b] = mainAt(stopCenter(stop), busLane)
    const zones = busDoors.map((door, i) => {
      const back = i === 1 ? 0.38 : 0
      // Leave 1.55 m on either side of the lane centre for through traffic.
      return [-door - back / 2, 2.65, 0.55 + back / 2, 1.1]
    })
    areas.push({ x, z, a, b, side: -1, fixtures: [], zones })
  }
  return (x, z, angle, half, width) => {
    for (const p of areas) {
      if (Math.abs(x - p.x) > 20 || Math.abs(z - p.z) > 20) continue
      const dx = x - p.x, dz = z - p.z
      const alongStreet = dx * p.a + dz * p.b
      const n = (dz * p.a - dx * p.b) * p.side
      const s = Math.sin(angle), c = Math.cos(angle)
      const u = s * p.a + c * p.b
      const v = (c * p.a - s * p.b) * p.side
      const a = Math.abs(u), b = Math.abs(v)
      for (const [offset, centre, length, depth] of p.zones) {
        const d = alongStreet - offset
        const t = n - centre
        if (Math.abs(d) < length + a * half + b * width &&
          Math.abs(t) < depth + b * half + a * width &&
          Math.abs(d * u + t * v) < half + a * length + b * depth &&
          Math.abs(t * u - d * v) < width + b * length + a * depth) return true
      }
      for (const f of p.fixtures) {
        const dx = f.cx - x, dz = f.cz - z
        const along = Math.max(0, Math.abs(dx * s + dz * c) - half)
        const across = Math.max(0, Math.abs(dx * c - dz * s) - width)
        if (along * along + across * across < (f.r + 0.06) ** 2) return true
      }
    }
    return false
  }
}
