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
  function hits(x, z, r, test) {
    return visit(x - r, z - r, x + r, z + r, (k) => cells.get(k)?.some(test))
  }
  return {
    insert,
    circle,
    hits,
    blocked: (x, z, r, y = 0) =>
      hits(x, z, r, (c) => y < c.h && (c.cx - x) ** 2 + (c.cz - z) ** 2 < (r + c.r) ** 2),
  }
}
