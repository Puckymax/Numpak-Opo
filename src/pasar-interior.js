import { pasarPoint, pasarAxis, counters } from './pasar-layout.mjs'

const wood = 0x7e4127,
  rattan = 0xe6ae64,
  steel = 0x324643,
  cream = 0xffe6ad
const brands = [
  'JERUK • APEL',
  'MANGGA • NAGA',
  'SEMANGKA',
  'MELON • PIR',
  'JAMBU • SAWO',
  'MANGGIS',
  'ES DAWET TELASIH',
  'LENJONGAN',
  'TIMLO SOLO',
  'CABUK RAMBAK',
  'INTIP SOLO',
  'GEMPOL PLERET',
  'SATE KERE',
  'BRAMBANG ASEM',
]
const palette = ['#a52a1e', '#19705a', '#9c451d', '#286080', '#84243a', '#24534c', '#b23d26']
const fruits = [
  0xff9921, 0xc82a1f, 0x8ab937, 0xd93563, 0x487633, 0x93aa34, 0xabc657, 0xffd75c, 0xbaca44, 0xb97b41,
  0x733455, 0x562d47,
]

export function interior(
  { tri, quad, texture, mat, furniture },
  { point: p, beam, block, ground, face, sign },
) {
  // All shop fronts and hanging menus share one atlas.
  mat(
    'kios',
    texture(1024, 2048, (c) => {
      for (const [i, name] of brands.entries()) {
        c.save()
        c.translate(0, i * 144)
        c.fillStyle = palette[i % 7]
        c.fillRect(0, 0, 1024, 144)
        c.strokeStyle = '#ffc768'
        c.lineWidth = 5
        c.strokeRect(12, 9, 1000, 126)
        c.textAlign = 'center'
        c.fillStyle = '#fff3c4'
        c.font = 'bold 94px sans-serif'
        c.fillText(name, 512, 107, 896)
        c.restore()
      }
    }),
    { emissive: 0x231707 },
  )
  function board(i, a, b, c, d) {
    const v = 1 - (i * 144 + 2) / 2048,
      u = v - 140 / 2048
    tri('kios', 0xffffff, a, b, c, [0, u, 1, u, 1, v])
    tri('kios', 0xffffff, c, d, a, [1, v, 0, v, 0, u])
  }
  // Two stacked layers with staggered centres avoid a flat fruit texture.
  function pile(x, y, z, r, color) {
    const height = r * (1 + 0.18 * Math.sin(53 * x + 24 * z))
    const q = (i, h = 0, w = 1) =>
      p(x + Math.cos((i * Math.PI) / 3) * r * w, y + h * height, z + Math.sin((i * Math.PI) / 3) * r * w)
    for (let j = 0; j < 6; j++) {
      quad('flat', color, q(j), q(j + 1), q(j + 1, 0.7, 0.76), q(j, 0.7, 0.76))
      tri('flat', color, q(j, 0.7, 0.76), q(j + 1, 0.7, 0.76), p(x, y + height, z))
      tri('flat', color, q(j), q(j + 1), p(x, y - height, z))
    }
    tri(
      'flat',
      0x61823d,
      p(x, y + height, z),
      p(x + r * 0.67, y + height * 1.26, z - 0.02),
      p(x + 0.03, y + height * 0.97, z + 0.045),
    )
  }
  function bulb(x, z, h) {
    beam([x, 5.83, z], [x, h + 0.28, z], 0.016, steel)
    block(x, h + 0.24, z, 0.16, 0.14, 0.16, steel)
    block(x, h, z, 0.18, 0.23, 0.18, 0xfff8df)
    const rim = (i) =>
      p(x + 0.34 * Math.cos((i * Math.PI) / 5), h + 0.09, z + 0.34 * Math.sin((i * Math.PI) / 5))
    for (let i = 0; i < 10; i++) tri('flat', 0x40615d, rim(i), rim(i + 1), p(x, h + 0.34, z))
  }
  for (const { side: s, z, menu: i } of counters) {
    const x = s * 3.25,
      tint = parseInt(palette[i % 7].slice(1), 16)
    // Narrow island counter. The vendor stands behind it, clear of the column.
    furniture.rectangle(...pasarPoint(x, z), ...pasarAxis, 0.59, 2.05, 1.53)
    ground(x, z, 3.4, 6, 0.046, 0xffffff, 'shade')
    block(x, 0.08, z, 1.07, 0.71, 4, wood)
    block(x, 0.78, z, 1.2, 0.1, 4.12, rattan)
    for (let j = 0; j < 4; j++) block(x - s * 0.55, 0.19 + j * 0.14, z, 0.05, 0.1, 3.93, rattan)
    for (const f of [-1, 1]) {
      block(x + s * 0.49, 0.15, z + f * 1.95, 0.09, 2.62, 0.1, steel)
      block(x, 0.11, z + f * 2.01, 1.08, 0.62, 0.045, tint)
    }
    block(s * 3.68, 2.86, z, 2.98, 0.12, 4.28, tint)
    block(s * 3.68, 2.35, z + 2.12, 2.98, 0.63, 0.06, wood)
    block(s * 3.68, 2.35, z - 2.12, 2.98, 0.63, 0.06, wood)
    block(s * 2.2, 2.35, z, 0.045, 0.63, 4.27, wood)
    board(
      i,
      p(s * 3.68 + 1.49, 2.36, z - 2.16),
      p(s * 3.68 - 1.49, 2.36, z - 2.16),
      p(s * 3.68 - 1.49, 2.98, z - 2.16),
      p(s * 3.68 + 1.49, 2.98, z - 2.16),
    )
    board(
      i,
      p(s * 3.68 - 1.49, 2.36, z + 2.16),
      p(s * 3.68 + 1.49, 2.36, z + 2.16),
      p(s * 3.68 + 1.49, 2.98, z + 2.16),
      p(s * 3.68 - 1.49, 2.98, z + 2.16),
    )
    const sidePanel = (u, y) => p(s * 2.17, y, z + s * u)
    board(i, sidePanel(-2.15, 2.36), sidePanel(2.15, 2.36), sidePanel(2.15, 2.98), sidePanel(-2.15, 2.98))
    for (let j = -4; j <= 4; j++)
      block(s * 2.14, 2.24, z + j * 0.466, 0.075, 0.13, 0.466, j % 2 ? tint : cream)
    for (let j = 0; j < 4; j++) {
      const v = z + (j - 1.5) * 0.985
      block(x, 0.88, v, 1, 0.12, 0.925, i < 6 ? 0x76401f : 0x3d762e)
      if (i < 6) {
        for (let f = -1; f <= 1; f += 2) block(x + s * 0.49 * f, 0.9, v, 0.055, 0.21, 0.93, rattan)
        block(x, 0.9, v + 0.464, 1.04, 0.2, 0.06, rattan)
        for (let layer = 0; layer < 2; layer++) {
          const n = 3 - layer
          for (let a = 0; a < n; a++)
            for (let b = 0; b < n; b++) {
              pile(
                x + (a - (n - 1) / 2) * 0.305,
                1.044 + 0.202 * layer,
                v + (b - (n - 1) / 2) * 0.303,
                0.157,
                fruits[2 * i + (j % 2)],
              )
            }
        }
      } else if (j === 3 || (j === 1 && i % 2 === 0)) {
        // Enamel pots, lids, handles and serving ladles.
        for (let k = 0; k < 12; k++) {
          const rim = (n, y, r) =>
            p(x + r * Math.sin((n * Math.PI) / 6), y, v + r * Math.cos((n * Math.PI) / 6))
          quad(
            'flat',
            0xb5c0bb,
            rim(k, 0.94, 0.31),
            rim(k + 1, 0.94, 0.31),
            rim(k + 1, 1.29, 0.34),
            rim(k, 1.29, 0.34),
          )
          tri('flat', 0xd9ded8, rim(k, 1.29, 0.34), rim(k + 1, 1.29, 0.34), p(x, 1.39, v))
        }
        block(x, 1.39, v, 0.14, 0.06, 0.1, steel)
        beam([x + 0.2, 1.19, v], [x + 0.42, 1.56, v + 0.11], 0.021, steel)
      } else {
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            block(
              x + a * 0.316,
              0.95,
              v + b * 0.29,
              0.26,
              0.12,
              0.24,
              [0xf9bd4d, 0xfadfb9, 0x83ac43, 0xbc6a37][(i + j + b) % 4],
            )
            block(x + a * 0.316, 1.07, v + b * 0.29, 0.22, 0.06, 0.21, cream)
          }
      }
    }
    // Shuttered perimeter stores and high slatted vents frame the two side aisles.
    const wall = s * 10.47
    block(wall, 0.04, z, 0.23, 4.29, 5.63, i % 2 ? 0x556861 : 0x756351)
    for (let j = -6; j <= 6; j++) block(wall - s * 0.13, 0.12, z + j * 0.42, 0.06, 3.85, 0.053, steel)
    for (let j = 0; j < 4; j++) block(wall - s * 0.04, 4.8 + j * 0.32, z, 0.26, 0.17, 5.34, wood)
    const panel = (u, y) => p(s * 10.26, y, z + s * u)
    board(i, panel(-2.81, 3.32), panel(2.81, 3.32), panel(2.81, 4.42), panel(-2.81, 4.42))
    bulb(s * 7.65, z, 4.18)
    if (s === 1) bulb(0, z, 4.58)
  }
  sign('pasarFood', 'JAJANAN  SOLO', '#87281e', '#fff5ce', 125)
  sign('pasarFruit', 'LOS  BUAH', '#8a4415', '#fffbdf', 145)
  sign('pasarExit', 'KELUAR   ↑', '#176757', '#fffbdf', 145)
  for (const [z, key] of [
    [-61, 'pasarFood'],
    [-49, 'pasarFruit'],
  ]) {
    for (const s of [-1, 1]) beam([s * 1.55, 3.96, z], [s * 1.55, 5.8, z], 0.026, steel)
    block(0, 3.28, z, 4.08, 0.82, 0.13, steel)
    face(0, 3.31, z + 0.074, 4, 0.76, 0xffffff, key)
    face(0, 3.31, z - 0.074, -4, 0.76, 0xffffff, 'pasarExit')
  }
  block(0, 0.1, -91.4, 20.8, 1.4, 0.16, wood)
  for (let j = -4; j <= 4; j++) {
    block(j * 2.24, 2.1, -91.3, 1.91, 3.61, 0.14, steel)
    for (let l = 0; l < 8; l++) block(j * 2.24, 2.32 + l * 0.45, -91.18, 1.96, 0.09, 0.16, rattan)
  }
}
