import { courtyard } from './heritage-court'
import { heritagePoint as at, heritageAxis } from './heritage-layout.mjs'
import { stationKit } from './station-kit'
import { factoryMaterials } from './heritage-materials'

const plaster = 0xc3bdb7,
  basalt = 0x8b8888,
  chalk = 0xe6dfd7,
  iron = 0x2b2926,
  ash = 0x8c8782
const tau = Math.PI * 2

export function heritage({ factory, paths }, kit) {
  factoryMaterials(kit)
  const local = stationKit(at, ...heritageAxis, kit)
  const { point: p, block, beam, face, solid, ground, sign } = local
  const { quad, tri, fill, colliders, furniture } = kit
  fill(factory[327001630], -0.018, 0x8b945c)
  for (const line of paths)
    kit.edges(line, (x, z, a, b, l) =>
      kit.strip(x, z, a, b, -0.1, 0, l + 0.2, 2.6, 0.015, 0xfff9e9, 'pavers'),
    )

  function shell(id, height) {
    const path = factory[id]
    const xs = path.map((q) => q[0]),
      zs = path.map((q) => q[1])
    colliders.push({
      p: path,
      x: Math.min(...xs),
      u: Math.max(...xs),
      z: Math.min(...zs),
      v: Math.max(...zs),
    })
    fill(path, height, 0x524945)
    for (let j = 0; j < path.length; j++) {
      const [x, z] = path[j],
        [u, v] = path[(j + 1) % path.length]
      const l = Math.hypot(x - u, z - v)
      quad('limewash', plaster, [x, 0, z], [u, 0, v], [u, height, v], [x, height, z], l / 9, height / 10)
      if (l > 14) {
        const n = Math.ceil(l / 7)
        for (let i = 0; i < n; i++) {
          const a = x + ((u - x) * i) / n,
            b = z + ((v - z) * i) / n
          kit.bar([a, 0, b], [a, height + 0.37, b], 0.46, ash)
        }
      }
    }
  }
  for (const [id, h] of [
    [327001631, 14.5],
    [327001633, 8.7],
    [327001634, 9.5],
    [327001635, 8],
    [327001636, 16.2],
  ])
    shell(id, h)

  // 327001632 has a recessed entrance on the court. Its service hall
  // extends behind the portal, leaving the covered vestibule walkable.
  for (const [x, w] of [
    [-8.76, 11.3],
    [30.7, 55.2],
  ]) {
    block(x, 0, -7.9, w, 16.2, 15.4, plaster, 'limewash')
    solid(x, -7.9, w, 15.4)
  }
  block(0, 0, -12.7, 6.3, 16.2, 5.8, plaster, 'limewash')
  solid(0, -12.7, 6.3, 5.8)
  block(0, 5.44, -5, 6.32, 10.76, 10.1, plaster, 'limewash')
  for (const s of [-1, 1]) {
    const x = s * 3.09
    quad('limewash', plaster, p(x, 0, 0), p(x, 0, -9.8), p(x, 5.4, -9.8), p(x, 5.4, 0), 2, 1)
    block(x, 0, -5, 0.1, 1.03, 9.7, basalt)
    for (let z = -1; z >= -9; z -= 2) {
      block(x, 0, z, 0.32, 5.44, 0.34, chalk)
      block(x, 1, z, 0.4, 0.15, 0.45, ash)
      beam([x, 5.31, z], [-x, 5.31, z], 0.17, iron)
    }
  }
  ground(0, -4, 6.5, 12, 0.022, 0xe0c8ac, 'pavers')
  block(0, 0, -9.67, 5, 4.12, 0.2, iron)
  for (const s of [-1, 1]) {
    block(1.18 * s, 0, -9.53, 2.31, 3.91, 0.17, 0x734932)
    face(1.18 * s, 1.05, -9.43, 1.87, 2.52, 0xffffff, 'factoryPane')
    block(s * 0.25, 0.85, -9.34, 0.06, 0.55, 0.12, 0xeac476)
  }
  sign('sugar', 'GEMBONGAN', '#372823', '#ffda8c', 134)
  face(0, 4.25, -9.34, 4, 0.69, 0xffffff, 'sugar')

  // A common bay in facade coordinates, also turned around the long wing.
  function facade(x, z, dx, dz, count, size, entry = -1) {
    const point = (u, y, d) => p(x + u * dx - d * dz, y, z + u * dz + d * dx)
    const panel = (u, y, d, w, h, c, m = 'limewash') =>
      quad(
        m,
        c,
        point(u - w / 2, y, d),
        point(u + w / 2, y, d),
        point(u + w / 2, y + h, d),
        point(u - w / 2, y + h, d),
        m === 'limewash' ? w / 6 : 1,
        m === 'limewash' ? h / 9 : 1,
      )
    function relief(u, y, d, w, h, c) {
      panel(u, y, d, w, h, c)
      for (const s of [-1, 1]) {
        const v = u + (s * w) / 2
        quad('flat', ash, point(v, y, -0.17), point(v, y, d), point(v, y + h, d), point(v, y + h, -0.17))
        const t = y + (s === 1 ? h : 0)
        quad(
          'flat',
          basalt,
          point(u - w / 2, t, d),
          point(u + w / 2, t, d),
          point(u + w / 2, t, -0.17),
          point(u - w / 2, t, -0.17),
        )
      }
    }
    for (let i = 0; i < count; i++) {
      const u = size * (i + 0.5),
        door = i === entry
      const y = door ? 5.48 : 0
      panel(u, y, 0, size, 16.3 - y, plaster)
      if (!door) relief(u, 0, 0.085, size, 2.56, basalt)
      for (let j = -1; j <= 1; j++) {
        const a = u + j * size * 0.245,
          bottom = door ? 6.15 : 3.04
        panel(a, bottom - 0.19, 0.1, 1.32, 13.46 - bottom, 0x494340)
        panel(a, bottom, 0.118, 0.99, 11.24 - bottom, 0xffffff, 'factoryPane')
        for (const s of [-1, 1]) relief(a + s * 0.61, bottom - 0.17, 0.225, 0.113, 13.64 - bottom, 0xbfb2a0)
        relief(a, bottom - 0.24, 0.32, 1.39, 0.18, chalk)
        panel(a, 11.38, 0.13, 0.96, 1.79, 0xbeb7ab)
        relief(a, 13.27, 0.3, 1.46, 0.24, ash)
      }
      panel(u, 14.18, 0.1, size - 0.86, 1.47, 0x443d3a)
      for (let j = -5; j <= 5; j++) relief(u + j * size * 0.07, 14.2, 0.29, size * 0.035, 1.46, plaster)
      for (const [y, d, h] of [
        [13.88, 0.34, 0.32],
        [15.6, 0.38, 0.26],
        [15.88, 0.51, 0.2],
        [16.13, 0.62, 0.29],
      ])
        relief(u, y, d, size, h, chalk)
    }
    for (let i = 0; i <= count; i++) {
      const u = i * size
      relief(u, 0, 0.65, 0.94, 16.92, plaster)
      relief(u, 0, 0.72, 0.99, 2.72, basalt)
      relief(u, 3.3, 0.71, 0.42, 12.39, chalk)
      for (const [y, w, d, h] of [
        [15.95, 1.14, 0.73, 0.15],
        [16.17, 1.28, 0.84, 0.44],
        [16.61, 1.43, 0.88, 0.16],
        [16.78, 1.59, 0.96, 0.28],
      ])
        relief(u, y, d, w, h, chalk)
    }
  }
  facade(-15.9, 0.11, 1, 0, 5, 6.36, 2)
  facade(18.2, 2, 0, 1, 11, 7.15)
  // Street-facing south wall and service entrance. The passage is centred
  // at x=67, following the second short service way.
  facade(58.2, -15.68, -1, 0, 11, 6.59)
  facade(58.39, -15.4, 0, 1, 3, 5.14)
  // Narrow steel windows along the wall by the south entrance.
  for (let x = 73; x < 88; x += 2.44) {
    quad(
      'factoryPane',
      0xffffff,
      p(x, 2, -3.15),
      p(x + 1.55, 2, -3.15),
      p(x + 1.55, 11, -3.15),
      p(x, 11, -3.15),
    )
    for (const y of [1.8, 11]) block(x + 0.78, y, -3.1, 1.98, 0.19, 0.48, chalk)
  }
  for (const x of [61.8, 72.2]) {
    block(x, 0, -6, 1.18, 6.86, 1.18, plaster, 'limewash')
    solid(x, -6, 1.18, 1.18)
    for (const [y, w] of [
      [0, 1.47],
      [1.04, 1.33],
      [6.35, 1.5],
      [6.76, 1.71],
    ])
      block(x, y, -6, w, 0.31, w, chalk)
  }
  block(67, 5.12, -6, 10, 1.25, 0.42, iron)
  for (const x of [60.5, 73.5]) kit.flag(...at(x, -8), ...heritageAxis)
  for (const x of [60.3, 74]) kit.tree(...at(x, -12), 9, 6, true)

  quad(
    'heritageLetters',
    0xffffff,
    p(71.46, 5.18, -6.33),
    p(62.54, 5.18, -6.33),
    p(62.54, 6.31, -6.33),
    p(71.46, 6.31, -6.33),
  )
  // Pitched factory bays, narrow raised roof lights and ridge flashing.
  function shed(x, z, y, w, d) {
    for (const s of [-1, 1]) {
      const e = x + (w * s) / 2
      quad(
        'roof',
        0x827572,
        p(e, y, z),
        p(e, y, z + d),
        p(x, y + 2.45, z + d),
        p(x, y + 2.45, z),
        d / 6,
        w / 9,
      )
      for (const v of [z, z + d]) tri('flat', ash, p(e, y, v), p(x, y, v), p(x, y + 2.45, v))
    }
    block(x, y + 2.4, z + d / 2, 0.38, 0.16, d, basalt)
    if (d > 18) {
      block(x, y + 2.08, z + d / 2, 1.87, 0.94, d - 6, 0x4c585c)
      block(x, y + 3, z + d / 2, 2.34, 0.15, d - 5.6, ash)
      for (let i = 3; i <= d - 3; i += 4) block(x, y + 2.08, z + i, 1.94, 0.94, 0.16, chalk)
    }
  }
  for (let i = 0; i < 3; i++) {
    shed(27 + 13.7 * i, 2.6, 16.2, 13.6, 79)
    shed(78.6 + 13.9 * i, -1, 14.5, 13.8, 49)
  }
  for (let i = 0; i < 5; i++) shed(-7 + 14.4 * i, -15.42, 16.2, 14.36, 15)
  shed(140, -6, 8.7, 15.6, 108)
  shed(123.5, 62, 9.5, 12, 38)
  shed(121, -6, 8, 13, 43)
  // The chimney rises above a pediment on the long factory roof.
  const chimney = (i, r, y) => p(26.5 + Math.cos((i * tau) / 32) * r, y, 33 + Math.sin((i * tau) / 32) * r)
  for (let i = 0; i < 32; i++) {
    for (const [y, r, t, s, c] of [
      [15, 2.64, 31.3, 1.91, plaster],
      [31.3, 2.14, 31.68, 2.14, ash],
      [31.68, 1.96, 33.2, 1.96, plaster],
      [33.2, 2.1, 33.64, 2.23, chalk],
      [33.64, 2.23, 33.66, 1.57, basalt],
      [33.66, 1.57, 31, 1.46, iron],
    ])
      quad(
        'limewash',
        c,
        chimney(i, r, y),
        chimney(i + 1, r, y),
        chimney(i + 1, s, t),
        chimney(i, s, t),
        0.13,
        (t - y) / 6,
      )
    tri('flat', iron, chimney(i, 1.46, 31), chimney(i + 1, 1.46, 31), p(26.5, 31, 33))
  }
  for (const s of [-1, 1]) {
    tri('limewash', chalk, p(17.9, 16.3, 33 + s * 7.4), p(17.9, 16.3, 33), p(17.9, 18.87, 33))
    beam([17.84, 16.4, 33 + s * 7.5], [17.84, 18.96, 33], 0.18, ash)
  }
  // Lettering and iron canopy stand proud of the plaster wall.
  block(0, 5.19, 1.36, 9.8, 0.21, 3.2, iron)
  for (let j = -8; j <= 8; j++) beam([j * 0.59, 5.12, 0.2], [j * 0.59, 5.12, 3.26], 0.062, 0x594334)
  for (const s of [-1, 1]) {
    beam([s * 4.15, 3.68, 0.32], [s * 4.15, 5.19, 3.08], 0.079, iron)
    beam([s * 4.15, 5.2, 3], [s * 4.15, 6.59, 3], 0.048, iron)
  }
  face(0, 5.42, 3.11, 15.7, 1.86, 0xffffff, 'heritageLetters')
  ground(1, 41, 34, 82, 0.017, 0xf1d9b6, 'courtStone')
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 12; j++) ground(i * 9.1, 4 + j * 6.36, 1.56, 1.56, 0.023, 0xf3d59f)
  courtyard(local, kit)
}
