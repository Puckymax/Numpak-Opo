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
