// Local facade coordinates shared by the two OSM station models.
export function stationKit(stationPoint, a, b, { quad, bar, strip, colliders, mat, texture }, masonry = 'flat') {
  const point = (x, y, z) => {
    const [u, v] = stationPoint(x, z)
    return [u, y, v]
  }
  const beam = (p, q, r, c) => bar(point(...p), point(...q), r, c)
  const face = (x, y, z, w, h, c, m = 'flat', repeat = 1) =>
    quad(
      m,
      c,
      point(x - w / 2, y, z),
      point(x + w / 2, y, z),
      point(x + w / 2, y + h, z),
      point(x - w / 2, y + h, z),
      repeat,
      1,
    )
  const ground = (x, z, w, d, h, c, m = 'flat') =>
    strip(...stationPoint(x - w / 2, z), a, b, 0, 0, w, d, h, c, m)
  function block(x, y, z, w, h, d, c, m = masonry) {
    const layer = (level) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => point(x + (i * w) / 2, level, z + (j * d) / 2))
    const bottom = layer(y),
      top = layer(y + h)
    quad(masonry, c, ...top)
    if (y > 0.05) quad(masonry, c, ...bottom)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad(
        m,
        c,
        bottom[i],
        bottom[j],
        top[j],
        top[i],
        m === 'flat' ? 1 : Math.max(1, Math.round((i % 2 ? d : w) / 2)),
        1,
      )
    }
  }
  function solid(x, z, w, d) {
    const p = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => stationPoint(x + (i * w) / 2, z + (j * d) / 2))
    const xs = p.map((q) => q[0]),
      zs = p.map((q) => q[1])
    colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
  }
  function sign(key, text, bg, fg, size) {
    mat(
      key,
      texture(1024, 192, (c) => {
        c.fillStyle = bg
        c.fillRect(0, 0, 1024, 192)
        c.fillStyle = fg
        c.textAlign = 'center'
        c.font = '900 ' + size + 'px Arial'
        c.fillText(text, 512, 94 + size * 0.36, 960)
      }),
    )
  }
  return { point, beam, face, ground, block, solid, sign }
}

export function frontage(site, kit) {
  const local = stationKit(site.at, ...site.axis, kit)
  function fixture(x, z, w, d, h) {
    kit.furniture.rectangle(...site.at(x, z), ...site.axis, w / 2, d / 2, h)
  }
  function title(key, text, bg, ink, x, y, z, w, h) {
    local.sign(key, text, bg, ink, 128)
    local.face(x, y, z, w, h, 0xffffff, key)
  }
  return { ...local, fixture, title }
}
