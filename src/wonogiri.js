import { place } from './place.mjs'
import { frontage } from './station-kit'
import { limasan, parkedCoaches } from './kartasura'
import { nguter, pasarKota, terminalGiri, giriKrida, wonogiriArea } from './wonogiri-layout.mjs'

const ivory = 0xf5e7c9,
  charcoal = 0x293539,
  teak = 0x78432a,
  brass = 0xe7b94f,
  clay = 0xae4524
const sides = [-1, 1]

function bazaar(site, kit) {
  const local = frontage(site, kit)
  const { block, solid, ground, fixture, title, face, beam } = local
  const town = site === pasarKota
  const width = town ? 63 : 29,
    depth = town ? 91 : 38
  const tint = town ? 0x934127 : 0x0c6957
  const panel = town ? '#813622' : '#075548'
  const name = town ? 'PASAR WONOGIRI' : 'PASAR NGUTER'
  const wares = town
    ? ['BATIK', 'SEMBAKO', 'BUAH', 'SAYUR', 'JAJANAN']
    : ['JAHE', 'JAMU', 'KUNYIT', 'KENCUR', 'TEMULAWAK']
  const goods = [0xd8a64a, 0xb97533, 0xdb702a, 0x8da52d, 0xbf442a]
  const prefix = site.id
  ground(0, -depth / 2 + 1, 10, depth + 8, 0.032, ivory, 'pavers')
  for (let j = 0; j < 5; j++) local.sign(prefix + j, wares[j], panel, '#ffeab2', 142)
  const wing = width / 2 - 5
  for (const s of sides) {
    const x = s * (5 + wing / 2)
    const h = town ? 10 : 5.8
    block(x, 0, -depth / 2, wing, h, depth, ivory, 'limewash')
    solid(x, -depth / 2, wing, depth)
    if (town) {
      // Repeating vertical screens shade two storeys of the city market.
      block(x, 4, -0.12, wing, 5.8, 0.36, charcoal)
      for (let i = 0; i < 40; i++) {
        const u = s * (5.2 + i * 0.66)
        block(u, 4.1, 0.18, 0.28, 5.8, 0.8, i % 5 === 0 ? brass : clay)
      }
      for (let i = 0; i < 4; i++) limasan(local, kit, x, h, -12 - 22 * i, wing + 1, 24, 3.4, 17)
    } else {
      limasan(local, kit, x, h, -19, wing + 1, 39, 2.4, 6)
      block(x, 4.1, 0, wing, 1.5, 0.45, tint)
      for (let i = 0; i < 12; i++) block(s * (5.4 + i * 0.77), 4.24, 0.34, 0.34, 1.13, 0.2, brass)
    }
    const bays = town ? 6 : 2
    for (let i = 0; i < bays; i++) {
      const u = s * (5 + ((i + 0.5) * wing) / bays)
      face(u, 0.1, 0.08, wing / bays - 0.14, 3.6, 0xffffff, 'b' + (i % 6))
      block(u, 3.45, 1, wing / bays, 0.26, 2.6, tint)
      block(u, 3.39, 2.32, wing / bays, 0.19, 0.11, brass)
      const post = u + s * (wing / bays / 2 - 0.1)
      block(post, 0, 1.8, 0.26, 3.48, 0.26, charcoal)
      fixture(post, 1.8, 0.26, 0.26, 3.48)
    }
    kit.flag(...site.at(s * (town ? 14 : 10), 3), ...site.axis)
    for (let i = 0; i < (town ? 14 : 6); i++) {
      const v = -4 - i * 6
      block(s * 4.39, 0, v, 1.3, 0.98, 5.4, teak)
      fixture(s * 4.39, v, 1.3, 5.4, 1.4)
      block(s * 4.18, 2.52, v, 1.94, 0.35, 5.72, i % 2 ? tint : 0xce8428)
      face(s * 4.18, 2.12, v + 2.85, 1.85, 0.54, 0xffffff, prefix + (i % 5))
      for (let j = 0; j < 13; j++) {
        const u = s * 4.35,
          z = v - 2.38 + j * 0.39
        block(u, 0.98, z, 1, 0.14, 0.37, brass)
        if (!town && i % 2) {
          for (const t of sides) {
            const a = u + 0.27 * t
            block(a, 1.12, z, 0.22, 0.41, 0.22, t === 1 ? 0x78341d : 0xe68b2c)
            block(a, 1.53, z, 0.094, 0.13, 0.094, ivory)
          }
        } else block(u, 1.12, z, 0.78, 0.11 + (j % 4) * 0.07, 0.32, goods[(i + j) % 5])
      }
    }
  }
  for (let i = 0; i < depth - 5; i += 6) {
    block(0, 5, -i - 2.95, 10, 0.23, 5.94, 0xc0d1c7)
    beam([-5, 4.8, -i], [5, 4.8, -i], 0.13, charcoal)
    block(0, 4.62, -i, 2, 0.15, 0.31, 0xfff3cb)
  }
  const level = town ? 6 : 4.4
  block(0, level, -0.3, 19, 3.7, 2.9, tint)
  block(0, level - 0.16, -0.3, 19.3, 0.17, 3.1, brass)
  title(prefix + 'Sign', name, panel, '#fff0be', 0, level + 0.18, 1.18, 18.6, 3.33)
  if (town) {
    block(0, 9.65, 0, 20, 0.94, 2.3, brass)
    limasan(local, kit, 0, 10.58, -3, 24, 14, 5, 11)
    limasan(local, kit, 0, 14, -3, 14, 8, 3.7, 7)
  } else limasan(local, kit, 0, 8, -4, 21, 15, 4.4, 8)
}

function terminal(kit) {
  const local = frontage(terminalGiri, kit)
  const { block, ground, fixture, solid, face, beam, sign, title } = local
  // Leave the mapped bus lane at z=10 and both access lanes clear.
  ground(0, -8, 51, 21, 0.038, ivory, 'pavers')
  ground(3, 24, 33, 20, 0.037, 0x777770)
  for (const s of sides) {
    block(s * 18, 0, -10, 13, 6.6, 18, ivory, 'limewash')
    solid(s * 18, -10, 13, 18)
    for (let i = 0; i < 6; i++) {
      block(s * (12.7 + i * 2.04), 0.38, -0.96, 1.93, 4.9, 0.26, 0x285365)
      block(s * (12.7 + i * 2.04), 5.45, -0.94, 2, 0.48, 0.28, 0xd97636)
    }
    for (let j = 0; j < 4; j++) {
      block(s * 8.7, 0.44, -j * 4.5, 3, 0.17, 0.71, teak)
      for (const a of sides) block(s * 8.7 + a, 0, -j * 4.5, 0.21, 0.48, 0.71, charcoal)
      fixture(s * 8.7, -j * 4.5, 3, 0.8, 0.68)
    }
    for (const z of [-17, 1.6]) {
      block(s * 10.5, 0, z, 0.63, 6, 0.63, ivory)
      fixture(s * 10.5, z, 0.63, 0.63, 6)
      beam([s * 10.5, 3, z], [s * 6.9, 6.2, z], 0.23, teak)
    }
    kit.flag(...terminalGiri.at(s * 14, 3), ...terminalGiri.axis)
    for (let i = 0; i < 3; i++) kit.tree(...terminalGiri.at(s * 33, 15 + i * 8), 9 + i)
  }
  block(0, 6, -8, 54, 0.72, 26, 0x285365)
  block(0, 6.71, -8, 54, 0.26, 26, brass)
  limasan(local, kit, 0, 6.95, -8, 52, 25, 5, 36)
  limasan(local, kit, 0, 10.8, -8, 38, 13, 4.2, 28)
  title('giriTerminal', 'TERMINAL GIRI ADIPURA', '#154456', '#fff4bf', 0, 4.55, 5.04, 23, 3.35)
  title('giriWaiting', 'RUANG TUNGGU', '#163647', '#ffffff', 0, 3.51, 1.7, 6, 1)
  sign('giriCoach', 'WONOGIRI', '#182d37', '#ffda58', 136)
  for (const x of [-12, -7, 7, 12, 17]) ground(x, 24, 0.19, 18, 0.052, ivory)
  parkedCoaches(local, kit, terminalGiri, 'giriCoach', 24, [
    [-9.5, 0xc13c24],
    [9.5, 0x187575],
    [14.5, 0x254e91],
  ])
}

function square(kit, sites) {
  const local = frontage(giriKrida, kit)
  const { block, ground, beam, fixture, title } = local
  kit.fill(sites.giriKrida, -0.012, 0x6ca544, 'palaceGrass')
  ground(0, -40, 5.6, 95, 0.026, 0xe6c495, 'pavers')
  for (const z of [-3, -44, -81]) ground(-5, z, 36, 3, 0.028, ivory, 'pavers')
  for (const s of sides) {
    const x = s < 0 ? -22 : 11
    ground(x, -43, 3, 80, 0.025, 0xe4b484, 'pavers')
    for (let j = 0; j < 8; j++) {
      const z = -9 - j * 9.2
      kit.tree(...giriKrida.at(x + s * 3, z), 9 + (j % 4))
      block(x - 2 * s, 0, z, 0.38, 0.67, 0.38, charcoal)
      beam([x - 2 * s, 0.5, z], [x - 2 * s, 3.5, z], 0.075, charcoal)
      block(x - 2 * s, 3.18, z, 0.49, 0.67, 0.49, 0xffeec1)
      block(x - 2 * s, 3.85, z, 0.69, 0.14, 0.69, teak)
      fixture(x - 2 * s, z, 0.48, 0.48, 4)
      if (j % 2 === 0) {
        block(x - 2 * s, 0.46, z + 2.7, 0.66, 0.15, 3, teak)
        block(x - 1.74 * s, 0.49, z + 2.7, 0.15, 0.68, 3, teak)
        for (const t of sides) block(x - 2 * s, 0, z + 2.7 + t, 0.74, 0.47, 0.22, charcoal)
        fixture(x - 2 * s, z + 2.7, 0.72, 3, 1.2)
      }
    }
    kit.flag(...giriKrida.at(s * 11, 1), ...giriKrida.axis)
    const u = 6.62 * s
    block(u, 0.03, 0.05, 8.1, 0.55, 1.42, charcoal)
    block(u, 0.58, 0.05, 7.95, 0.18, 1.33, brass)
    block(u, 0.76, 0.05, 7.76, 1.57, 0.8, teak)
    title(
      'giriSquare' + s,
      s === 1 ? 'KRIDA BAKTI' : 'ALUN-ALUN GIRI',
      '#733925',
      '#fff4d2',
      u,
      0.78,
      0.48,
      7.7,
      1.52,
    )
    fixture(u, 0.05, 8.1, 1.42, 2.3)
    for (let i = 0; i < 22; i++) {
      const a = s * (2.85 + 0.36 * i)
      block(a, 0.06, 1.35, 0.36, 0.38, 0.76, 0x537f35)
      block(a, 0.43, 1.4, 0.23, 0.21, 0.31, i % 3 ? 0xf3b735 : 0xc44739)
    }
    fixture(u, 1.35, 8, 0.76, 0.62)
  }
  // Open pendopo on the south lawn.
  for (const x of [-11, 1])
    for (const z of [-77, -69]) {
      block(x, 0, z, 0.51, 4, 0.51, teak)
      fixture(x, z, 0.51, 0.51, 4)
    }
  limasan(local, kit, -5, 4, -73, 18, 13, 3.7, 7)
  limasan(local, kit, -5, 6.95, -73, 11, 8, 3.6, 4)
  kit.flag(...giriKrida.at(-4, -44), ...giriKrida.axis)
}

// Only add parapets to crossings on the signed through route. A single chain
// of posts follows each bridge, including the slight bend over the river.
function crossings(data, kit, signs) {
  for (const [level, points] of data.banks) {
    kit.fill(points, level ? -0.045 : -0.128, level ? 0x438483 : 0x9d8451)
  }
  for (const [i, [x, z]] of data.fields.entries()) {
    const color = [0xb5b953, 0x97aa46, 0x7b9a42, 0x92b45c][i % 4]
    kit.strip(x - 39, z, 1, 0, 0, 0, 78, 18, -0.14, color, 'palaceGrass')
    for (const side of sides) kit.strip(x - 39, z, 1, 0, 0, side * 9, 78, 0.62, -0.096, 0x867a43)
  }
  const route = new Set(data.spine.map(String))
  const spans = []
  for (const [width, path] of data.bridges) {
    if (!path.every((q) => route.has(String(q)))) continue
    kit.edges(path, (x, z, a, b, length) => {
      spans.push([x, z, a, b, length])
      for (const s of sides) {
        const offset = s * (width / 2 + 0.36)
        const pt = (d, y, side = offset) => [x + a * d - b * side, y, z + b * d + a * side]
        const n = Math.ceil(length / 3.2)
        const step = length / n
        for (let i = 0; i < n; i++) {
          const d = i * step
          kit.bar(pt(d, 0.23), pt(d + step, 0.23), 0.25, i % 2 ? ivory : charcoal)
          kit.bar(pt(d, 0.02), pt(d, 1.24), 0.14, ivory)
          for (const h of [0.72, 1.12]) kit.bar(pt(d, h), pt(d + step, h), 0.086, 0xc53323)
          if (length > 40 && i % 9 === 0) {
            kit.bar(pt(d, 0), pt(d, 6.8), 0.11, charcoal)
            kit.bar(pt(d, 6.4), pt(d, 7, offset - s * 1.7), 0.09, charcoal)
            kit.bar(pt(d, 7, offset - s * 1.65), pt(d, 7, offset - s * 2.6), 0.19, ivory)
          }
        }
        kit.furniture.rectangle(
          x + (a * length) / 2 - b * offset,
          z + (b * length) / 2 + a * offset,
          a,
          b,
          length / 2,
          0.25,
          1.24,
        )
      }
    })
  }
  for (const [x, z, h] of data.trees) {
    if (wonogiriArea(x, z) || signs.some(([u, v]) => Math.hypot(x - u, z - v) < 10)) continue
    if (
      spans.some(([u, v, a, b, l]) => {
        const t = Math.max(0, Math.min(l, (x - u) * a + (z - v) * b))
        return Math.hypot(x - u - t * a, z - v - t * b) < 26
      })
    )
      continue
    kit.tree(x, z, h)
  }
}

// Roadside posts sit outside the carriageway. The overhead panels clear trucks.
function directions(data, kit) {
  const signs = []
  for (const [i, label] of [
    [68, '↑  NGUTER  •  WONOGIRI'],
    [225, '↖  PASAR NGUTER'],
    [286, '↑  WONOGIRI'],
    [427, 'TERMINAL GIRI ADIPURA  ↗'],
    [528, '↑  PUSAT KOTA'],
    [621, '↖  ALUN-ALUN'],
  ]) {
    const [x, z] = data.spine[i],
      [u, v] = data.spine[i + 1]
    const site = place('wg' + i, label, x, z, Math.atan2(u - x, z - v))
    const { block, beam, fixture, title } = frontage(site, kit)
    signs.push(site.at(-8.45, 0))
    beam([-8.45, 0, 0], [-8.45, 7, 0], 0.145, charcoal)
    fixture(-8.45, 0, 0.34, 0.34, 7)
    beam([-8.45, 6.7, 0], [-2, 6.7, 0], 0.15, charcoal)
    beam([-8.45, 5.1, 0], [-6, 6.7, 0], 0.092, charcoal)
    block(-5.1, 5.61, 0.19, 6.98, 1.54, 0.24, ivory)
    title(site.id, label, '#08583c', '#ffffff', -5.1, 5.67, 0.32, 6.83, 1.42)
  }
  return signs
}

export function wonogiri(data, kit) {
  for (const site of [nguter, pasarKota]) {
    kit.fill(data.sites[site.id], 0.022, 0xe2d5b9, 'pavers')
    bazaar(site, kit)
  }
  kit.fill(data.sites.terminalGiri, -0.017, 0xb4aa98)
  terminal(kit)
  square(kit, data.sites)
  crossings(data, kit, directions(data, kit))
}
