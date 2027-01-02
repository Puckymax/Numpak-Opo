// OSM way 329257083, rotated parallel to Jl. Mayor Jenderal MT. Haryono.
// metres east/south of 110.82 E, 7.57 S (the same projection as balapan.py).
export const plot = [
  [-930.7, -1701.2],
  [-912.5, -1682.9],
  [-928.6, -1649.7],
  [-949.1, -1670.1],
]
export const lane = -1.55
export const entry = 11.4
export function stationSite() {
  const x = -930,
    z = -1675,
    yaw = -Math.atan2(11.3, 22.8)
  const a = Math.cos(yaw),
    b = -Math.sin(yaw)
  const at = (u, d) => [x + a * u - b * d, z + b * u + a * d]
  const local = (X, Z) => [(X - x) * a + (Z - z) * b, (Z - z) * a - (X - x) * b]
  const near = (X, Z, r = 33) => Math.abs(X - x) < r && Math.abs(Z - z) < r
  const obstacles = []
  function blocked(X, Z, angle, half, width) {
    if (!near(X, Z)) return false
    const [u, d] = local(X, Z)
    const c = Math.cos(angle - yaw),
      s = Math.sin(angle - yaw)
    const C = Math.abs(c),
      S = Math.abs(s)
    return obstacles.some(([i, j, w, h]) => {
      const dx = u - i,
        dz = d - j
      return (
        Math.abs(dx) < w + C * width + S * half &&
        Math.abs(dz) < h + C * half + S * width &&
        Math.abs(dx * c - dz * s) < width + C * w + S * h &&
        Math.abs(dx * s + dz * c) < half + S * w + C * h
      )
    })
  }
  function bay(X, Z, angle) {
    if (!near(X, Z)) return
    const [u, d] = local(X, Z)
    if (Math.abs(u - lane) > 1.65 || Math.abs(d) > 15) return
    if (Math.cos(angle - yaw) < 0.89) return 'Hadap panah'
    if (Math.abs(u - lane) > 1.1) return 'Luruskan'
    if (d > 2.1) return 'Maju ' + Math.ceil(d - 1.6) + ' m'
    if (d < -1.65) return 'Mundur ' + Math.ceil(-d - 1.2) + ' m'
    return 'Isi BBM'
  }
  return { x, z, yaw, a, b, at, local, near, axis: [a, b], blocked, bay, obstacles }
}
