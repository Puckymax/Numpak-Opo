import { streetCarts } from './keraton-market'
import { tugu, pasar, terminal, petilasan } from './kartasura-layout.mjs'
import { stationKit } from './station-kit'

const ivory = 0xf8e6bf,
  ochre = 0xd49c43,
  gold = 0xffcc5b,
  coal = 0x323538,
  teal = 0x14625c,
  clay = 0xa54528,
  wood = 0x673a26
const tau = 2 * Math.PI

// Hipped tiled roof with a raised ridge and corner flashing.
export function limasan(local, kit, x, y, z, w, d, h, ridge, color = clay) {
  const { point: p, beam } = local
  const corner = (a, b) => p(x + (a * w) / 2, y, z + (b * d) / 2)
  const peak = (a) => p(x + (a * ridge) / 2, y + h, z)
  for (const s of [-1, 1]) {
    kit.tri('roof', color, corner(s, -1), corner(s, 1), peak(s), [0, 0, d / 4, 0, d / 8, h / 2])
    kit.quad('roof', color, corner(-1, s), corner(1, s), peak(1), peak(-1), w / 4, d / 7)
    beam([x - w / 2, y, z + (s * d) / 2], [x + w / 2, y, z + (s * d) / 2], 0.155, wood)
    for (const t of [-1, 1])
      beam([x + (s * w) / 2, y, z + (t * d) / 2], [x + (s * ridge) / 2, y + h, z], 0.137, 0xe0955a)
  }
  if (ridge > 0) beam([x - ridge / 2 - 0.4, y + h, z], [x + ridge / 2 + 0.4, y + h, z], 0.21, 0xd67443)
}

function island(local, { furniture, quad, tri, tree, roads, nearest, flag }) {
  const { block, beam, point: p, face, sign, ground } = local
  const ring = (j, r, y) => p(r * Math.sin((j * tau) / 48), y, r * Math.cos((j * tau) / 48))
  furniture.circle(...tugu.at(0, 0), 8.1, 0.7)
  furniture.circle(...tugu.at(0, 0), 2.45, 13)

  for (let i = 0; i < 48; i++) {
    for (const [r, y, w, h, c] of [
      [8.19, 0, 8.19, 0.27, i % 4 < 2 ? coal : 0xfdfafa],
      [8.19, 0.27, 7.89, 0.27, ivory],
      [7.89, 0.26, 5.4, 0.44, 0x697c30],
      [5.4, 0.44, 5.38, 0.82, 0x954939],
      [5.38, 0.82, 4.91, 0.82, ivory],
      [4.91, 0.82, 0, 0.85, 0x4b792e],
    ])
      quad('flat', c, ring(i, r, y), ring(i + 1, r, y), ring(i + 1, w, h), ring(i, w, h))
    for (let j = 0; j < 8; j++) {
      const u = i + j / 8,
        r = 6.6 + 0.55 * Math.sin(j * 13 + i)
      tri(
        'flat',
        [0x345b23, 0x7fa335, 0x53791c][j % 3],
        ring(u - 0.31, r, 0.31),
        ring(u + 0.31, r, 0.31),
        ring(u, r + 0.31, 0.71 + 0.3 * Math.sin(i * j)),
      )
      tri(
        'flat',
        i % 8 < 4 ? 0xe44b46 : 0xffc415,
        ring(u - 0.14, r, 0.65),
        ring(u + 0.14, r, 0.68),
        ring(u, r + 0.09, 0.84),
      )
    }
  }
  for (let j = 0; j < 96; j++) {
    const k = j / 2
    for (const r of j % 4 === 0 ? [8.55, 13.3] : [8.55])
      quad(
        'paint',
        ivory,
        ring(k, r, 0.035),
        ring(k + 0.5, r, 0.035),
        ring(k + 0.5, r + 0.13, 0.035),
        ring(k, r + 0.13, 0.035),
      )
  }
  for (let j = 0; j < 36; j++) {
    const angle = (tau * j) / 36,
      a = Math.cos(angle),
      b = Math.sin(angle)
    const [x, z] = tugu.at(20.2 * a, 20.2 * b)
    if (b > 0.94 || nearest(x, z, roads).dist < 6) continue
    if (j % 3 === 0) tree(x, z, 9.4, 6.7, true)
    else if (j % 3 === 1) flag(x, z, ...tugu.axis)
    else {
      const post = (d, y) => [a * d, y, b * d]
      beam(post(20.2, 0), post(20.2, 8.2), 0.089, coal)
      beam(post(20.2, 7.7), post(18.1, 8.7), 0.076, coal)
      beam(post(18.5, 8.7), post(17.42, 8.7), 0.192, ivory)
      furniture.circle(x, z, 0.13, 8.2)
    }
  }
  // Tiered masonry pedestal and four tapering faces.
  for (const [y, w, h, c] of [
    [0.81, 5.7, 0.32, coal],
    [1.13, 5.19, 0.17, ochre],
    [1.3, 4.81, 1.36, 0x4f4a46],
    [2.66, 5.1, 0.19, ivory],
    [2.85, 4.7, 0.36, 0x905235],
    [3.21, 4.05, 0.19, gold],
    [3.4, 3.7, 0.31, coal],
    [3.7, 3.29, 0.24, ivory],
    [9.88, 2.35, 0.31, coal],
    [10.19, 2.64, 0.21, ochre],
    [10.4, 2.12, 0.42, wood],
    [10.82, 1.7, 0.2, gold],
  ])
    block(0, y, 0, w, h, w, c)
  sign('tuguName', 'KARTASURA', '#26272a', '#ffdb82', 148)
  for (let j = 0; j < 4; j++) {
    const dx = Math.cos((j * Math.PI) / 2),
      dz = Math.sin((j * Math.PI) / 2)
    const pt = (u, y, v) => p(u * dx - v * dz, y, u * dz + v * dx)
    const panel = (m, c, w, y, r, t, h, s) => quad(m, c, pt(-w, y, r), pt(w, y, r), pt(t, h, s), pt(-t, h, s))
    panel('tuguName', 0xffffff, 2.23, 1.58, 2.43, 2.23, 2.4, 2.43)
    panel('limewash', ivory, 1.49, 3.94, 1.49, 1, 9.9, 1)
    panel('flat', coal, 0.76, 3.94, 1.52, 0.46, 9.9, 1.04)
    for (let i = 0; i < 6; i++) {
      const y = 4.15 + i * 0.88,
        r = 1.57 - (y - 3.94) * 0.082,
        w = 0.46 - i * 0.029
      quad(
        'flat',
        gold,
        pt(-w, y + 0.39, r),
        pt(0, y, r + 0.03),
        pt(w, y + 0.39, r),
        pt(0, y + 0.79, r - 0.04),
      )
    }
    for (const s of [-1, 1]) tri('flat', gold, pt(s * 0.73, 11, 0.72), pt(0, 13.47, 0), pt(0, 11, 0.95))
    tri('flat', ochre, pt(-0.73, 11, 0.72), pt(0.73, 11, 0.72), pt(0, 13.47, 0))
  }
  // Direction signs on the Solo approach, above the traffic envelope.
  for (const x of [-8.6, 17]) {
    beam([x, 0, 69], [x, 7.49, 69], 0.11, coal)
    block(x, 0, 69, 0.47, 0.67, 0.47, ivory)
    furniture.circle(...tugu.at(x, 69), 0.22, 7.5)
  }
  for (const y of [6.26, 7.46]) beam([-8.6, y, 69], [17, y, 69], 0.11, coal)
  for (const [x, m, text] of [
    [-3.3, 'ksJogja', 'YOGYAKARTA'],
    [4.1, 'ksBoyolali', 'BOYOLALI'],
  ]) {
    sign(m, text, '#075639', '#ffffff', 117)
    block(x, 5.91, 69, 7.22, 1.85, 0.16, ivory)
    face(x, 6.04, 69.09, 7.01, 1.59, 0x075639)
    face(x + 0.48, 6.08, 69.1, 5.92, 1.51, 0xffffff, m)
    const u = x - 2.88,
      v = x < 0 ? -0.34 : 0
    beam([u, 6.3, 69.17], [u + v, 7.33, 69.17], 0.065, ivory)
    beam([u + v, 7.33, 69.17], [u - 0.31, 6.95, 69.17], 0.066, ivory)
    beam([u + v, 7.33, 69.17], [u + 0.31, 6.95 - v * 0.53, 69.17], 0.066, ivory)
  }
}

function market(local, kit, sites) {
  const { block, ground, point: p, beam, solid, face, sign } = local
  const { quad, tri, furniture } = kit
  streetCarts(kit, local, (x, y, z, w, h, key) => face(x, y, z, w, h, 0xffffff, key), pasar.at, pasar.axis, [
    [-12, 8, -1],
    [12, 8, -1],
    [19, 8, -1],
  ])
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const x = side * (6.1 + j * 1.03)
      kit.parked(...pasar.at(x, 10.2), ...pasar.axis, 1.21, [0x282828, 0xffead7, 0xc34a2c][j % 3])
      ground(x, 10.2, 1.65, 3, 0.037, 0xffffff, 'shade')
    }
  kit.fill(sites.market, 0.016, 0xc6ae91)
  ground(0, -30, 12, 62, 0.027, 0xffedc7, 'pavers')
  sign('ksMarket', 'PASAR KARTASURA', '#125049', '#ffdf89', 135)
  sign('ksCounty', 'KABUPATEN SUKOHARJO', '#125049', '#ffffff', 116)
  const goods = ['BUAH SEGAR', 'SAYUR MAYUR', 'SEMBAKO', 'BATIK', 'JAMU', 'JAJAN PASAR']
  const colors = [0x267367, 0xe09d37, 0xb14933, 0x336b84, 0x709437, 0xc35e28]
  for (const [i, name] of goods.entries()) sign('los' + i, name, '#' + colors[i].toString(16), '#fff7cd', 133)
  for (const s of [-1, 1]) {
    const x = s * 23
    block(x, 0, -32, 34, 8.2, 54, ivory, 'limewash')
    solid(x, -32, 34, 54)
    limasan(local, kit, x, 8.14, -32, 40, 57, 5, 22)
    block(x, 7.48, -4.96, 34, 0.71, 0.42, teal)
    for (let i = 0; i < 8; i++) {
      const a = s * (8.4 + i * 4.39)
      const color = colors[i % 6]
      block(a, 0.12, -4.88, 3.94, 3.7, 0.39, coal)
      face(a, 0.13, -4.63, 3.73, 3.19, 0xf4e5c9, 'b' + (i % 6))
      block(a, 4.48, -4.77, 3.79, 2.15, 0.52, wood)
      for (let j = -4; j <= 4; j++) block(a + j * 0.395, 4.67, -4.47, 0.31, 1.8, 0.15, teal)
      for (let j = 0; j < 8; j++) {
        const u = a - 2 + j * 0.5
        quad(
          'flat',
          j % 2 ? ivory : color,
          p(u, 3.29, -1.32),
          p(u + 0.5, 3.29, -1.32),
          p(u + 0.5, 4.1, -4.73),
          p(u, 4.1, -4.73),
        )
      }
      face(a, 2.79, -1.31, 4, 0.62, 0xffffff, 'los' + (i % 6))
      block(a - 2.06, 0, -1.65, 0.23, 3.45, 0.23, teal)
      block(a, 0.1, -2.93, 3.85, 0.87, 1.36, wood)
      furniture.rectangle(...pasar.at(a, -2.98), ...pasar.axis, 2.19, 1.52, 1.3)
      for (let j = -2; j <= 2; j++)
        block(a + j * 0.72, 0.98, -2.94, 0.67, 0.35, 0.93, colors[(j + 2 + i) % 6])
    }
    for (let j = 0; j < 10; j++) {
      const z = -7 - j * 5.5
      block(s * 5.28, 0, z, 0.43, 6.81, 0.43, ivory)
      block(s * 5.28, 0, z, 0.61, 1.23, 0.61, teal)
      block(s * 4.28, 0.09, z, 1.82, 1.07, 4.93, wood)
      furniture.rectangle(...pasar.at(s * 4.35, z), ...pasar.axis, 1.14, 2.69, 1.58)
      const c = colors[(j + (s + 1)) % 6]
      block(s * 4.51, 2.69, z, 3, 0.32, 5.39, c)
      for (let k = 0; k < 6; k++) {
        block(s * 4.19, 1.14, z - 2 + k * 0.8, 1.54, 0.11, 0.74, ochre)
        for (let m = 0; m < 4; m++)
          block(
            s * (3.68 + m * 0.33),
            1.25,
            z - 2 + k * 0.8,
            0.29,
            0.13 + ((m + k) % 3) * 0.09,
            0.57,
            colors[(k + j + (m % 2)) % 6],
          )
      }
      for (const v of [-2, 2]) block(s * 3.67, 1.1, z + v, 0.08, 1.7, 0.08, wood)
      block(s * 4.15, 0.19, z, 1.9, 0.13, 5.19, ochre)
      block(s * 4.15, 0.99, z, 1.98, 0.13, 5.19, ochre)
      face(s * 4.41, 2.44, z + 2.49, 2.71, 0.59, 0xffffff, 'los' + (j % 6))
      if (s === 1) {
        beam([-5.6, 6.29, z], [5.6, 6.29, z], 0.13, teal)
        beam([0, 6.3, z], [0, 4.71, z], 0.034, coal)
        block(0, 4.7, z, 2.27, 0.11, 0.25, 0xfff3bd)
      }
    }
    block(s * 5.31, 0, -2.33, 0.89, 9.25, 0.95, ivory)
    solid(s * 5.31, -2.33, 0.89, 0.95)
    block(s * 5.31, 0, -2.33, 1.1, 1.46, 1.13, teal)
    for (const y of [1.46, 5.42, 8.42]) block(s * 5.31, y, -2.33, 1.18, 0.24, 1.24, ochre)
    kit.flag(...pasar.at(s * 8.5, -0.21), ...pasar.axis)
  }
  for (const s of [-1, 1])
    quad('roof', clay, p(0, 10, -60), p(0, 10, -3), p(s * 8, 6.85, -3), p(s * 8, 6.85, -60), 12, 2)
  block(0, 5.54, -2.43, 12.9, 3.16, 1.5, teal)
  face(0, 6.66, -1.65, 12.04, 1.73, 0xffffff, 'ksMarket')
  face(0, 5.68, -1.65, 7.49, 1, 0xffffff, 'ksCounty')
  tri('flat', wood, p(-7, 8.69, -1.79), p(7, 8.69, -1.79), p(0, 12.4, -1.79))
  for (let j = -14; j <= 14; j++) block(j * 0.45, 8.75, -1.68, 0.18, 3.6 - Math.abs(j) * 0.24, 0.15, ochre)
  for (const s of [-1, 1]) {
    quad('roof', clay, p(s * 8, 8.5, 0.1), p(s * 8, 8.5, -10), p(0, 12.83, -10), p(0, 12.83, 0.1), 3, 3)
    beam([s * 8, 8.5, 0.1], [0, 12.83, 0.1], 0.24, wood)
  }
}

// A walk-through waiting hall, with service lanes on the north and south.
function busStation(local, kit, sites) {
  const { block, ground, solid, sign, face, beam, point: p } = local
  const { furniture } = kit
  kit.fill(sites.terminal, -0.023, 0x8b975d)
  ground(0, 22, 65, 59, -0.012, 0xc6bcab, 'asphalt')
  ground(0, 5, 57, 15, 0.023, 0xfff2e2, 'pavers')
  for (const s of [-1, 1]) {
    block(s * 16, 0.02, 3, 19, 4.96, 10, ivory)
    solid(s * 16, 3, 19, 10)
    for (let j = 0; j < 5; j++) {
      const x = s * (8.42 + j * 3.76)
      block(x, 0.61, 8, 3.42, 3.4, 0.19, teal)
      for (const k of [-1, 0, 1]) face(x + k, 1.1, 8.12, 0.92, 2.58, 0xb0dde1, 'factoryPane')
      block(x, 0.89, 8.19, 3.45, 0.18, 0.45, ochre)
    }
    for (let j = 0; j < 5; j++) {
      const x = s * (6 + j * 5)
      block(x, 0, 11, 0.42, 5.17, 0.42, teal)
      block(x, 0, 11, 0.73, 1.04, 0.73, ivory)
      solid(x, 11, 0.72, 0.72)
      beam([x, 3.81, 11], [x + s * 1.39, 5.1, 11], 0.087, teal)
      beam([x, 3.81, 11], [x - s * 1.39, 5.1, 11], 0.087, teal)
    }
    for (const x of [9, 14, 19, 24]) {
      block(x * s, 0.43, 9.4, 3.25, 0.14, 0.51, 0x34739b)
      block(x * s, 0.45, 9.15, 3.25, 0.52, 0.14, 0x34739b)
      for (const a of [-1, 1]) block(x * s + a, 0.01, 9.4, 0.08, 0.47, 0.41, coal)
      furniture.rectangle(...terminal.at(x * s, 9.4), ...terminal.axis, 1.63, 0.34, 1)
    }
    for (let j = 0; j <= 5; j++) ground(s * (7 + j * 4.48), 22, 0.125, 16, 0.024, ivory)
    for (let j = 1; j <= 5; j++) ground(s * (4.76 + j * 4.48), 14, 4.51, 0.13, 0.024, ivory)
    kit.flag(...terminal.at(s * 4.5, 11), ...terminal.axis)
    for (let z = 14; z < 56; z += 10) kit.tree(...terminal.at(s * 31, z), 10.5, 8, true)
  }
  limasan(local, kit, 0, 5.16, 4, 57, 17, 4.3, 43)
  block(0, 4.87, 4, 56, 0.32, 16.4, teal)
  block(0, 5.3, 8, 18, 2.21, 10, ivory)
  limasan(local, kit, 0, 7.51, 8, 21, 13, 3.82, 8)
  sign('ksStation', 'TERMINAL KARTASURA', '#114f4d', '#fff2be', 136)
  face(0, 5.44, 13.04, 17.6, 1.94, 0xffffff, 'ksStation')
  sign('ksWait', 'RUANG TUNGGU', '#183858', '#ffffff', 146)
  face(0, 3.77, 11.25, 6.5, 1.11, 0xffffff, 'ksWait')
  for (const x of [-2, 0, 2]) ground(x, 21, 1.21, 14, 0.023, ivory)
  sign('ksCoach', 'KARTASURA', '#0f191a', '#ffb832', 147)
  for (const s of [-1, 1]) {
    for (const z of [1, 5, 9]) {
      block(s * 5.62, 0, z, 0.49, 4.78, 0.49, teal)
      solid(s * 5.62, z, 0.5, 0.5)
      block(s * 4.46, 0.45, z, 1.71, 0.13, 3.14, wood)
      block(s * 5.25, 0.48, z, 0.16, 0.61, 3.14, wood)
      for (const d of [-1, 1]) block(s * 4.46, 0, z + d, 1.43, 0.44, 0.13, coal)
      furniture.rectangle(...terminal.at(s * 4.46, z), ...terminal.axis, 0.89, 1.6, 1.15)
    }
  }
  // Static intercity coaches. Do not register them as active BST services.
  parkedCoaches(local, kit, terminal, 'ksCoach', 21.3, [
    [-22.68, 0x204f62], [-13.72, 0xb63721], [9.24, 0x18715f], [22.68, 0xc86720],
  ])
}

export function parkedCoaches(local, kit, site, board, z, coaches) {
  const { furniture } = kit
  const { block, face, ground, beam, point: p } = local
  for (const [x,c] of coaches) {
    furniture.rectangle(...site.at(x, z), ...site.axis, 1.36, 5.86, 3.62)
    ground(x, z, 5.4, 16, 0.032, 0xffffff, 'shade')
    block(x, 0.41, z, 2.52, 3.08, 11.6, 0xf5eddc)
    block(x, 0.4, z, 2.56, 1.09, 11.64, c)
    block(x, 3.49, z - 0.73, 1.8, 0.21, 6.27, ivory)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 8; j++) block(x + s * 1.26, 1.68, z - 5 + j * 1.416, 0.05, 1.53, 1.38, 0x21323d)
      for (const d of [-3.56, 3.64]) {
        const tire = (i, r, w) =>
          p(x + s * w, 0.57 + r * Math.sin((i * tau) / 16), z + d + r * Math.cos((i * tau) / 16))
        for (let j = 0; j < 16; j++) {
          kit.quad(
            'flat',
            0x18191b,
            tire(j, 0.54, 1),
            tire(j + 1, 0.54, 1),
            tire(j + 1, 0.54, 1.32),
            tire(j, 0.54, 1.32),
          )
          kit.tri('flat', 0x1a1b20, tire(j, 0.54, 1.32), tire(j + 1, 0.54, 1.32), tire(j, 0, 1.33))
          kit.tri('flat', 0xb0b8b6, tire(j, 0.31, 1.34), tire(j + 1, 0.31, 1.34), tire(j, 0, 1.37))
        }
      }
      block(x + s * 1.35, 2.08, z + 5.78, 0.2, 0.61, 0.19, coal)
      block(x + s * 0.91, 0.69, z + 5.86, 0.54, 0.22, 0.1, 0xfff5cd)
    }
    block(x, 1.36, z + 5.81, 2.42, 1.94, 0.06, 0x1a2c37)
    face(x, 2.91, z + 5.86, 2.18, 0.32, 0xffffff, board)
    block(x, 1.26, z + 5.84, 2.46, 0.08, 0.07, ivory)
    for (const s of [-1, 1]) {
      for (const y of [0.65, 1.24, 1.47]) block(x + s * 1.289, y, z, 0.035, 0.074, 11.43, ivory)
      for (const d of [-1.91, -0.65, 0.61, 1.87]) block(x + s * 1.31, 0.97, z + d, 0.05, 0.09, 0.29, coal)
      for (let j = 0; j < 8; j++) block(x + s * 1.296, 2.91, z - 5 + j * 1.416, 0.04, 0.075, 1.38, 0x7a98a4)
      beam([x + s, 3.31, z + 5.8], [x + s * 1.37, 3.06, z + 5.92], 0.068, coal)
      beam([x + s * 1.37, 3.06, z + 5.92], [x + s * 1.35, 2.43, z + 5.78], 0.056, coal)
    }
    face(x, 1.74, z + 5.85, 2.23, 1.15, 0x364851)
    for (const s of [-1, 1]) beam([x + 0.15 * s, 1.55, z + 5.87], [x + s, 1.82, z + 5.87], 0.029, coal)
    for (let j = 0; j < 4; j++) block(x, 0.81 + j * 0.092, z + 5.84, 1.19, 0.061, 0.059, coal)
    block(x, 0.54, z + 5.86, 0.5, 0.14, 0.08, gold)
  }
}

function ruins(local, kit, sites) {
  const { block, solid, sign, face, ground } = local
  const { furniture, quad } = kit
  kit.mat(
    'ksBrick',
    kit.texture(
      512,
      256,
      (ctx) => {
        let seed = 312
        const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
        ctx.fillStyle = '#72574a'
        ctx.fillRect(0, 0, 512, 256)
        for (let j = 0; j < 16; j++)
          for (let i = -1; i < 8; i++) {
            const x = i * 64 + 32 * (j % 2),
              y = j * 16,
              v = 122 + Math.floor(rand() * 73)
            ctx.fillStyle = 'rgb(' + v + ',' + Math.round(v * 0.55) + ',' + Math.round(v * 0.37) + ')'
            ctx.fillRect(x, y, 62, 14)
            ctx.fillStyle = '#f6b28460'
            ctx.fillRect(x, y, 61, 2)
          }
        for (let i = 0; i < 14000; i++) {
          ctx.fillStyle = rand() < 0.5 ? '#2a180f40' : '#ffc8ac3b'
          ctx.fillRect(rand() * 512, rand() * 256, rand() * 6, rand() * 3)
        }
      },
      true,
    ),
  )
  kit.fill(sites.walls, -0.022, 0x81914d, 'palaceGrass')
  // Keep gaps wherever the recorded wall intersects a present-day lane.
  const lanes = kit.roads.filter((r) => Math.abs(r.x + 8900) < 350 && Math.abs(r.z + 1150) < 350)
  kit.edges([...sites.walls, sites.walls[0]], (x, z, a, b, l) => {
    const n = Math.ceil(l / 3),
      w = l / n
    for (let i = 0; i < n; i++) {
      const u = x + a * (i + 0.5) * w,
        v = z + b * (i + 0.5) * w
      if (kit.nearest(u, v, lanes).dist < 6.4) continue
      const h = 2.7 + 0.32 * Math.cos(i * 0.66) + 0.15 * Math.sin(i * 81)
      const pt = (d, y, s) => [u + a * d - b * s, y, v + b * d + a * s]
      const r = w / 2
      furniture.rectangle(u, v, a, b, r, 0.51, h)
      for (const s of [-1, 1]) {
        quad(
          'ksBrick',
          0xf6e4d6,
          pt(-r, 0, 0.51 * s),
          pt(r, 0, 0.51 * s),
          pt(r, h, 0.51 * s),
          pt(-r, h, 0.51 * s),
          w / 3,
          h / 1.55,
        )
        quad(
          'ksBrick',
          ivory,
          pt(s * r, 0, -0.51),
          pt(s * r, 0, 0.51),
          pt(s * r, h, 0.51),
          pt(s * r, h, -0.51),
          0.3,
          h / 1.55,
        )
      }
      quad('flat', 0x68603a, pt(-r, h, -0.56), pt(r, h, -0.56), pt(r, h, 0.56), pt(-r, h, 0.56))
    }
  })
  sign('ksPalace', 'PETILASAN KARATON KARTASURA', '#382920', '#ffe591', 137)
  for (const s of [-1, 1]) {
    const x = s * 5.01
    solid(x, 1.38, 2.97, 2.56)
    for (const [y, w, h] of [
      [0, 3.2, 0.51],
      [0.51, 2.86, 0.37],
      [0.88, 2.54, 2.92],
      [3.8, 2.95, 0.33],
      [4.13, 2.6, 0.32],
      [4.45, 2.22, 0.38],
      [4.83, 1.89, 0.47],
      [5.3, 1.35, 0.45],
      [5.75, 0.77, 0.48],
    ]) {
      block(x, y, 1.38, w, h, w, 0xffe1c8, 'ksBrick')
      block(x, y + h - 0.085, 1.38, w + 0.14, 0.1, w + 0.14, 0x8a5237)
    }
    block(x, 1.37, 2.68, 1.45, 1.98, 0.15, 0x543329)
    block(x, 1.54, 2.77, 1.11, 1.66, 0.14, 0xe2b891, 'ksBrick')
    for (let j = 0; j < 5; j++) {
      const u = s * (10 + j * 6.6)
      kit.tree(...petilasan.at(u, -6 - (j % 2) * 3), 13 + (j % 3) * 2, 12, true)
      kit.tree(...petilasan.at(u, 8 + (j % 2) * 5), 10 + (j % 4), 8, true)
    }
  }
  block(0, 4.14, 1.38, 8.6, 1.15, 0.74, wood)
  face(0, 4.21, 1.78, 6.91, 0.99, 0xffffff, 'ksPalace')
  limasan(local, kit, 0, 5.3, 1.38, 10.01, 2.53, 1.44, 7.5)
  for (const side of [-1, 1]) {
    ground(side * 16, 7, 19, 9, -0.017, 0x81914d, 'palaceGrass')
    for (let j = 0; j < 110; j++) {
      const x = side * (6.8 + j * 0.16),
        z = 3.26 + Math.sin(j * 5) * 0.4
      for (let k = -2; k <= 2; k++) {
        const c = [0x62812e, 0x3d6122, 0x989e31][j % 3]
        kit.tri(
          'flat',
          c,
          local.point(x - 0.088, 0, z),
          local.point(x + 0.088, 0, z + 0.12),
          local.point(x + 0.15 * k, 0.37 + 0.22 * Math.cos(j * k), z + 0.31 * Math.cos(k * 5)),
        )
      }
    }
  }
  for (let j = 0; j < 42; j++) {
    const u = -54 + ((j * 53) % 92),
      v = -21 - ((j * 87) % 149)
    if (kit.nearest(...petilasan.at(u, v), lanes).dist > 6)
      kit.tree(...petilasan.at(u, v), 10 + (j % 8), 10, j < 10)
  }
}

// A signal node is on the travel lane. Offset its post to the kerb while
// keeping the overhead housing aligned with the OSM approach.
function signals(nodes, { roads, nearest, bar, tri, mat, mats, furniture }) {
  const grid = roads.filter((r) => r.x < -8000),
    arterial = grid.filter((r) => r.w >= 8)
  const colors = [0x38ed91, 0xffad25, 0xf02818]
  for (let i = 0; i < 6; i++) mat('ksLens' + i)
  for (const [x, z] of nodes) {
    const group = nodes.filter(([u, v]) => Math.hypot(u - x, v - z) < 65)
    const dx = x - group.reduce((s, q) => s + q[0], 0) / group.length
    const dz = z - group.reduce((s, q) => s + q[1], 0) / group.length
    const r = nearest(x, z, arterial),
      dir = dx * r.a + dz * r.b > 0 ? 1 : -1
    const a = r.a * dir,
      b = r.b * dir
    const pt = (w, h, d = 0) => [x - b * w + a * d, h, z + a * w + b * d]
    let offset = r.w / 2 + 1.03
    const room = (w) => nearest(x - b * w, z + a * w, grid).dist
    if (room(-offset) > room(offset)) offset = -offset
    if (room(offset) < 2) continue
    furniture.circle(x - b * offset, z + a * offset, 0.17, 7.2)
    bar(pt(offset, 0), pt(offset, 7.1), 0.139, coal)
    for (let j = 0; j < 5; j++) bar(pt(offset, 0.18 + j * 0.43), pt(offset, 0.39 + j * 0.43), 0.147, ochre)
    bar(pt(offset, 7), pt(0, 7), 0.12, coal)
    bar(pt(offset, 5.1), pt(offset * 0.56, 7), 0.08, coal)
    bar(pt(0, 5.08), pt(0, 7.12), 0.52, coal)
    const phase = Math.abs(a) > Math.abs(b) ? 0 : 3
    for (let j = 0; j < 3; j++) {
      const y = 5.46 + j * 0.56
      bar(pt(-0.32, y + 0.24, 0.42), pt(0.32, y + 0.24, 0.42), 0.08, coal)
      const rim = (k) => pt(0.193 * Math.cos((k * tau) / 12), y + 0.193 * Math.sin((k * tau) / 12), 0.54)
      for (let k = 0; k < 12; k++) tri('ksLens' + (phase + j), 0x17191c, pt(0, y, 0.54), rim(k), rim(k + 1))
    }
  }
  let last = -1
  return (clock) => {
    const t = clock % 42
    const state = t < 17 ? 0 : t < 20 ? 1 : t < 21 ? 2 : t < 38 ? 3 : t < 41 ? 4 : 5
    if (state === last) return
    last = state
    for (let i = 0; i < 6; i++) {
      const active = state < 3 ? (i < 3 ? state : 2) : i < 3 ? 2 : state - 3
      mats['ksLens' + i].emissive.set(i % 3 === active ? colors[active] : 0)
    }
  }
}

export function kartasura(data, kit) {
  const local = (site) => stationKit(site.at, ...site.axis, kit)
  island(local(tugu), kit)
  market(local(pasar), kit, data.sites)
  busStation(local(terminal), kit, data.sites)
  ruins(local(petilasan), kit, data.sites)
  return signals(data.signals, kit)
}
