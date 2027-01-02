import { mall, jamu, pasar, alun, southArea } from './sukoharjo-layout.mjs'
import { stationKit } from './station-kit'
import { limasan } from './kartasura'

const stone = 0xe6d4b1,
  dark = 0x283338,
  timber = 0x753a25,
  gold = 0xeabc54,
  red = 0xa63227,
  glass = 0x316174
const sides = [-1, 1]

function frontage(site, kit) {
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

function square(local, kit, sites) {
  const { block, ground, fixture, title, beam } = local
  kit.fill(sites.satyaNegara, -0.012, 0x6c9d49, 'palaceGrass')
  ground(0, -55, 6, 115, 0.023, stone, 'pavers')
  for (const z of [-7, -55, -105]) ground(0, z, 132, 4, 0.025, stone, 'pavers')
  for (const s of sides) {
    ground(s * 64, -56, 4, 101, 0.027, stone, 'pavers')
    for (let i = 0; i < 9; i++) {
      kit.tree(...alun.at(s * 69, -15 - 10 * i), 10 + (i % 4))
      if (i !== 4) kit.tree(...alun.at(s * (10 + 6 * i), -110), 9 + (i % 3))
    }
    for (const x of [19, 28, 38, 51, 58]) kit.tree(...alun.at(x * s, -12), 9 + (x % 4))
    for (const z of [-18, -89]) {
      const x = s * 45
      for (const i of sides)
        for (const j of sides) {
          block(x + i * 4, 0, z + j * 3, 0.33, 3.7, 0.33, timber)
          fixture(x + i * 4, z + j * 3, 0.33, 0.33, 3.7)
        }
      limasan(local, kit, x, 3.5, z, 12, 10, 2.6, 4)
      limasan(local, kit, x, 5.5, z, 7, 5, 2.3, 3)
    }
    for (const i of [5, 14, 24, 34, 44, 54, 62]) {
      const x = s * i
      fixture(x, -4, 0.36, 0.36, 4)
      block(x, 0, -4, 0.46, 0.7, 0.46, dark)
      beam([x, 0.4, -4], [x, 3.6, -4], 0.1, dark)
      block(x, 3.2, -4, 0.5, 0.63, 0.5, 0xffebb4)
      block(x, 3.83, -4, 0.72, 0.11, 0.72, dark)
      block(x, 3.94, -4, 0.25, 0.24, 0.25, gold)
      if (i >= 14) {
        block(x + 2 * s, 0.44, -4, 3, 0.12, 0.69, timber)
        block(x + 2 * s, 0.56, -3.7, 3, 0.5, 0.14, timber)
        for (const j of sides) block(x + 2 * s + j, 0, -4, 0.18, 0.46, 0.58, dark)
        fixture(x + 2 * s, -4, 3, 0.7, 1.05)
      }
    }
    kit.flag(...alun.at(s * 12, -2), ...alun.axis)
    for (const x of [18, 28, 38, 48]) {
      block(s * x, 0.02, -1.8, 9, 0.51, 1.5, stone)
      block(s * x, 0.52, -1.8, 8.8, 0.54, 1.3, 0x507c29)
      for (let i = 0; i < 18; i++)
        block(s * x - 4.15 + i * 0.49, 1.02, -1.5, 0.27, 0.14, 0.24, i % 2 ? 0xffba32 : 0xd85148)
      fixture(s * x, -1.8, 9, 1.5, 1)
    }
  }
  for (const s of sides) {
    const x = s * 7.4
    block(x, 0.02, -1.9, 9, 0.55, 1.8, dark)
    block(x, 0.57, -1.9, 8.6, 0.17, 1.6, gold)
    block(x, 0.74, -1.9, 8.3, 1.61, 1, 0x692e23)
    fixture(x, -1.9, 9, 1.8, 2.35)
    title('square' + s, s < 0 ? 'ALUN-ALUN' : 'SATYA NEGARA', '#692e23', '#ffefb4', x, 0.81, -1.385, 8, 1.42)
  }
  kit.flag(...alun.at(4, -55), ...alun.axis)
}

function shopping(local, kit, sites) {
  const { block, ground, solid, fixture, title, face } = local
  kit.fill(sites.parkMall, 0.012, stone, 'pavers')
  block(0, 0, -55, 109, 19, 97, stone, 'limewash')
  solid(0, -55, 109, 97)
  ground(0, 6, 74, 26, 0.028, 0xe6d9bd, 'pavers')
  for (const s of sides) {
    block(s * 34, 0, -6, 38, 18, 5, 0xf6ead1)
    solid(s * 34, -6, 38, 5)
    for (let i = 0; i < 9; i++) {
      const x = s * (17 + i * 4.1)
      face(x, 0.18, -3.47, 4, 4, 0xffffff, 'b' + (i % 6))
      block(x, 5, -3.4, 4, 8, 0.45, glass)
      for (let j = 0; j < 4; j++) block(x + j - 0.9, 4.6, -3, 0.2, 9, 0.72, i % 2 ? 0xad6536 : 0xe89342)
    }
    block(s * 34, 14, -3.4, 38, 1, 1, 0x713719)
    for (const x of [19, 29, 36]) kit.tree(...mall.at(s * x, 14), 10)
  }
  // A faceted glass rotunda with continuous horizontal sun shades.
  for (let i = -7; i <= 7; i++) {
    const t = i * 0.105
    const front = stationKit(
      (u, v) =>
        mall.at((18 + v) * Math.sin(t) + u * Math.cos(t), -12 + (18 + v) * Math.cos(t) - u * Math.sin(t)),
      Math.cos(0.09 - t),
      Math.sin(0.09 - t),
      kit,
    )
    for (let j = 0; j < 5; j++) {
      front.face(0, 0.02 + 4 * j, 0, 1.91, 4, (j + i) % 2 ? 0x365664 : 0x427282)
      front.block(0, 3.81 + 4 * j, 0.12, 2, 0.2, 0.38, 0xbecdd0)
    }
    front.block(-0.94, 0, 0.06, 0.11, 20, 0.23, dark)
    front.block(0, 20, 0.17, 2.2, 1, 1.8, stone)
    front.solid(0, -2, 2.3, 4)
  }
  block(0, 12, 6, 24, 4.7, 1.6, dark)
  title('thePark', 'THE PARK   •   SOLO BARU', '#243337', '#ffecbb', 0, 12.15, 6.83, 23, 4.35)
  block(0, 5.6, 6, 34, 0.47, 10, stone)
  block(0, 5.38, 11, 34, 0.32, 0.18, 0x94522b)
  for (const x of [-13, -7, 7, 13]) {
    block(x, 0, 9, 0.7, 5.7, 0.7, 0xe9e4d5)
    fixture(x, 9, 0.7, 0.7, 5.7)
  }
}

function market(local, kit, sites) {
  const { block, solid, ground, face, fixture, title } = local
  kit.fill(sites.pasarSukoharjo, 0.021, stone, 'pavers')
  ground(0, -19, 11, 51, 0.029, 0xffe8c8, 'pavers')
  for (const s of sides) {
    for (const [x, z, w, d] of [
      [22, -9, 34, 16],
      [12, -26, 14, 18],
    ]) {
      block(x * s, 0, z, w, 8, d, stone, 'limewash')
      solid(x * s, z, w, d)
      limasan(local, kit, x * s, 8, z, w + 2, d + 2, 3.5, w * 0.6)
    }
    for (let i = 0; i < 8; i++) {
      const x = s * (7 + i * 4.2)
      face(x, 0.1, -0.96, 4.1, 3.7, 0xffffff, 'b' + (i % 6))
      block(x, 4.2, -0.94, 3.75, 3, 0.26, dark)
      for (let j = -3; j <= 3; j++) block(x + j * 0.51, 4.1, -0.6, 0.18, 3.2, 0.42, 0xe89749)
      block(x, 3.47, 0.1, 4.25, 0.4, 2.8, red)
      block(x, 3.43, 1.54, 4.25, 0.22, 0.21, gold)
      if (i % 2 === 0) {
        block(x, 0, 1, 0.35, 3.5, 0.35, stone)
        fixture(x, 1, 0.35, 0.35, 3.5)
      }
    }
    for (let i = 0; i < 6; i++) {
      const z = -3 - i * 5.4,
        x = s * 4.54
      block(x, 0, z, 1, 0.86, 4.7, timber)
      fixture(x, z, 1, 4.7, 0.94)
      block(x, 2.68, z, 1.65, 0.3, 5.3, i % 2 ? red : 0xe6932e)
      for (let j = 0; j < 12; j++) {
        block(
          x,
          0.86,
          z + j * 0.37 - 2,
          0.86,
          0.28 + (j % 3) * 0.08,
          0.35,
          [0xde5331, 0x88bd3d, 0xffb72d][(i + j) % 3],
        )
      }
    }
    kit.flag(...pasar.at(s * 11, 3), ...pasar.axis)
  }
  block(0, 4.2, -17, 11, 0.4, 34, stone)
  for (let i = 1; i < 7; i++) block(0, 4, -5 * i, 10, 0.11, 0.53, 0xfff1cb)
  block(0, 4.55, -0.5, 20, 4.5, 2.8, red)
  title('southMarket', 'PASAR IR. SOEKARNO', '#a63227', '#fff4bd', 0, 5.54, 0.94, 19, 3.25)
  title('southTown', 'S U K O H A R J O', '#a63227', '#ffffff', 0, 4.58, 0.94, 8, 0.98)
  limasan(local, kit, 0, 9, -3, 23, 10, 5, 13)
}

// Turn profiles for the pedestal, basket, vessels and bronze figure.
function monument(local, kit, sites) {
  const { point, beam, title } = local
  kit.fill(sites.garden, 0.023, 0x759b43, 'palaceGrass')
  kit.fill(sites.jamu, 0.027, stone, 'pavers')
  function form(x, z, color, profile) {
    function p(i, [h, r, dx = 0, dz = 0]) {
      const t = (i * Math.PI) / 10
      return point(x + dx + r * Math.sin(t), h, z + dz + r * Math.cos(t))
    }
    for (let j = 1; j < profile.length; j++)
      for (let i = 0; i < 20; i++) {
        const a = profile[j - 1],
          b = profile[j]
        kit.quad('flat', color, p(i, a), p(i + 1, a), p(i + 1, b), p(i, b))
      }
  }
  kit.furniture.circle(...jamu.at(0, 0), 3.8, 0.87)
  kit.furniture.circle(...jamu.at(0, 0), 1.95, 9)
  form(0, 0, dark, [
    [0, 3.8],
    [0.27, 3.8],
    [0.28, 3.36],
    [0.59, 3.36],
    [0.6, 3],
    [0.85, 3],
    [0.86, 1.87],
    [3, 1.62],
    [3.16, 1.95],
    [3.45, 1.95],
    [3.46, 0],
  ])
  for (const h of [1, 2.88, 3.31])
    form(0, 0, gold, [
      [h, h > 3 ? 1.99 : 1.9],
      [h + 0.12, h > 3 ? 1.99 : 1.9],
    ])
  title('jamuName', 'JAMU GENDONG', '#243434', '#ffe29c', 0, 1.52, 1.91, 3.86, 0.9)
  const bronze = 0xbc7837
  form(0, 0, 0x87502b, [
    [3.45, 0.82],
    [4, 0.73],
    [4.9, 0.61, 0.08],
    [5.65, 0.68],
    [6, 0.55],
  ])
  form(0, 0, bronze, [
    [5.8, 0.62],
    [6.35, 0.51],
    [7, 0.67, 0, 0.17],
    [7.25, 0.59, 0, 0.2],
    [7.45, 0.27, 0, 0.22],
    [7.6, 0.23, 0, 0.2],
    [7.81, 0.43, 0, 0.24],
    [8.28, 0.47, 0, 0.22],
    [8.59, 0.24],
    [8.63, 0],
  ])
  form(0, -0.13, timber, [
    [8.12, 0.48, 0, 0.21],
    [8.52, 0.51, 0, 0.18],
    [8.71, 0.27, 0, 0.1],
    [8.76, 0],
  ])
  form(0, -0.53, timber, [
    [8.1, 0.19],
    [8.38, 0.34],
    [8.64, 0],
  ])
  form(0.38, -0.92, 0x985721, [
    [5.21, 0.4],
    [5.37, 0.63],
    [7.04, 0.81],
    [7.06, 0],
  ])
  for (let i = 0; i < 8; i++) {
    const h = 5.45 + i * 0.214,
      r = 0.68 + i * 0.024
    form(0.38, -0.92, gold, [
      [h, r],
      [h + 0.07, r],
    ])
  }
  for (const [x, z, h] of [
    [0.1, -1.18, 7.4],
    [0.72, -1.23, 7.62],
    [0.85, -0.68, 7.34],
    [-1.13, 0.8, 5.9],
  ]) {
    form(x, z, bronze, [
      [h - 0.81, 0.16],
      [h - 0.55, 0.26],
      [h, 0.24],
      [h + 0.16, 0.11],
      [h + 0.38, 0.11],
      [h + 0.39, 0],
    ])
  }
  for (const s of sides) {
    beam([s * 0.48, 7.16, 0.16], [s * 0.94, 6.44, 0.32], 0.23, bronze)
    beam([s * 0.94, 6.44, 0.32], s > 0 ? [0.33, 6.98, 0.87] : [-1.13, 6.14, 0.8], 0.17, gold)
    beam([0.39, 7.07, -0.7], [s * 0.45, 7.29, 0.35], 0.1, gold)
    beam([s * 0.45, 7.29, 0.35], [0.26, 6.66, 0.71], 0.09, gold)
  }
}

export function sukoharjo(data, kit) {
  square(frontage(alun, kit), kit, data.sites)
  shopping(frontage(mall, kit), kit, data.sites)
  market(frontage(pasar, kit), kit, data.sites)
  monument(frontage(jamu, kit), kit, data.sites)
  for (const [x, z, h] of data.trees) {
    if (!southArea(x, z)) kit.tree(x, z, h)
  }
}
