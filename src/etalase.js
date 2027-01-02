// All named shop bays share one atlas and the same two triangles per backdrop.
// The sides, sill and glass stand in front of the image so they occlude it at grazing angles.
export function displayWindows({ mat, tri, quad, texture, interiors }) {
  interiors.anisotropy = 6
  mat('etalase', interiors)
  mat(
    'teak',
    texture(512, 384, (c) => {
      const panel = (x, y, w, h, color) => {
        c.fillStyle = color
        c.fillRect(x, y, w, h)
      }
      panel(0, 0, 512, 384, '#351911')
      for (let x = 0; x < 512; x += 128) {
        panel(x + 5, 3, 115, 378, '#693e29')
        panel(x + 12, 17, 99, 350, '#241815')
        const sky = c.createLinearGradient(0, 0, 0, 364)
        sky.addColorStop(0, '#65818a')
        sky.addColorStop(0.58, '#2a2824')
        sky.addColorStop(1, '#18171a')
        panel(x + 18, 23, 87, 329, sky)
        for (let i = 1; i < 6; i++) panel(x + 13, 18 + i * 56, 102, 6, '#522d1c')
        panel(x + 59, 18, 6, 332, '#522d1c')
      }
      for (const x of [242, 266]) panel(x, 194, 5, 68, '#cdb16e')
    }),
  )
  function tile(name, kind, i, centre) {
    if (name === 'RUKUN MAKMUR') return 8
    if (kind === 'market') return i === centre ? 2 : i % 2
    if (kind === 'books' || name === 'Masdon Library') return 5
    if (kind === 'cafe') return 3 + (i % 2)
    if (kind === 'batik') return i === centre ? null : 6
    if (kind === 'civic' || kind === 'museum') return null
    return 7
  }
  return (pt, name, kind, i, count, a, b, top, depth = 0) => {
    const index = tile(name, kind, i, Math.floor(count / 2))
    const low = 0.19,
      back = depth && index !== null ? -depth : 0.025,
      front = 0.24
    const p = pt(a, low, back),
      q = pt(b, low, back),
      r = pt(b, top, back),
      s = pt(a, top, back)
    if (index === null) quad('teak', 0xffffff, p, q, r, s)
    else {
      const u = (index % 3) / 3 + 0.005,
        v = (2 - Math.floor(index / 3)) / 3 + 0.005
      const w = 1 / 3 - 0.01
      const light = kind === 'market' ? 0xf4f6ff : 0xe8e1d5
      tri('etalase', light, p, q, r, [u, v, u + w, v, u + w, v + w])
      tri('etalase', light, r, s, p, [u + w, v + w, u, v + w, u, v])
    }
    for (const x of [a, b])
      quad(
        'flat',
        depth ? 0x765137 : 0x594e43,
        pt(x, low, back),
        pt(x, low, front),
        pt(x, top, front),
        pt(x, top, back),
      )
    for (const y of [low, top])
      quad(
        'flat',
        depth ? 0x9d7653 : 0x8e8479,
        pt(a, y, back),
        pt(b, y, back),
        pt(b, y, front),
        pt(a, y, front),
      )
    if (index !== null)
      quad(
        'shopGlass',
        0xffffff,
        pt(a, low, front),
        pt(b, low, front),
        pt(b, top, front),
        pt(a, top, front),
      )
  }
}
