import { streetCarts } from './keraton-market'
import { pasarPoint as at, pasarAxis, pasarCarts, pasarCabs, westHalls } from './pasar-layout.mjs'

const green = 0x194339,
  gold = 0xe8ad45,
  lamp = 0xfff5c9,
  clay = 0x92523a
export function plaza(kit, local, roof) {
  const { block, beam, ground, solid, sign, face, point: p } = local
  const { tree, furniture, parked, quad } = kit
  // Street lamps have two hanging fixtures on cast-iron scrolls.
  function lantern(x, z) {
    furniture.circle(...at(x, z), 0.21, 5.8)
    block(x, 0, z, 0.34, 0.77, 0.34, green)
    beam([x, 0.66, z], [x, 5.91, z], 0.088, green)
    for (const y of [0.67, 0.8, 4.52, 5.24, 5.88]) block(x, y, z, 0.31, 0.09, 0.31, gold)
    for (const s of [-1, 1]) {
      kit.lamp(p(x + s * 1.2, 4.78, z), 'lantern')
      const q = (d, y) => [x + d * s, y, z]
      for (const [a, b] of [
        [
          [0, 4.6],
          [0.71, 5.31],
        ],
        [
          [0, 5.31],
          [1.2, 5.31],
        ],
        [
          [1.2, 5.31],
          [1.2, 5.02],
        ],
        [
          [0.26, 5.31],
          [0.57, 5.57],
        ],
        [
          [0.57, 5.57],
          [0.86, 5.31],
        ],
      ])
        beam(q(...a), q(...b), 0.04, green)
      for (const [y, w, h, c] of [
        [4.51, 0.33, 0.07, green],
        [4.58, 0.32, 0.4, lamp],
        [4.98, 0.47, 0.09, green],
        [5.07, 0.31, 0.09, gold],
      ])
        block(x + s * 1.2, y, z, w, h, w, c)
    }
  }
  sign('westHall', 'PASAR GEDE BARAT', '#6e231b', '#fff6d1', 101)
  for (const [x, z, w, d] of westHalls) {
    const edge = z + d / 2
    block(x, 0, z, w, 7.6, d, 0xe5cb9d)
    solid(x, z, w, d)
    roof(x, z, w + 2, d + 2, 7.6, 3.65, clay)
    block(x, 0, edge, w, 7.42, 0.19, 0x3a3231)
    for (const y of [3.15, 7.22]) block(x, y, edge, w + 0.4, 0.39, 1.27, 0xf9e8c4)
    for (let i = -2; i <= 2; i++) {
      const u = x + (i * w) / 5
      block(u, 0, edge + 0.18, w * 0.17, 3, 0.25, i % 2 ? 0x556561 : 0x7d6959)
      for (const s of [-1, 1]) {
        block(u + (s * w) / 10, 0, edge + 0.32, 0.24, 7.36, 0.47, 0xffe2bb)
        for (let j = 0; j < 9; j++)
          block(x + s * (w / 2 + 0.04), 4.63 + j * 0.28, z + (i * d) / 5, 0.18, 0.17, d * 0.16, 0x73503c)
      }
      for (let j = 0; j < 6; j++) block(u, 3.62 + j * 0.24, edge + 0.35, w * 0.195, 0.12, 0.12, 0xbb764e)
      for (let j = 0; j < 4; j++) block(u, 5.33 + j * 0.38, edge + 0.35, w * 0.195, 0.16, 0.14, 0xeed1a2)
      quad(
        'flat',
        i % 2 ? 0x9c3e30 : 0xb65637,
        p(u - w / 10, 3.37, edge + 0.38),
        p(u + w / 10, 3.37, edge + 0.38),
        p(u + w / 10, 2.89, edge + 1.58),
        p(u - w / 10, 2.89, edge + 1.58),
      )
    }
    if (x === -37) face(x, 3.56, edge + 0.71, 8.4, 1.48, 0xffffff, 'westHall')
  }
  const paint = [0x2b303a, 0x992121, 0xe7e1c8, 0x28578c, 0x303234, 0x9e2524]
  for (const s of [-1, 1]) {
    lantern(s * 10.9, -30.4)
    for (let j = 0; j < 6; j++) {
      const x = s * (4.53 + j * 1.04)
      parked(...at(x, -32.5), ...pasarAxis, -1.58 + s * 0.29, paint[(j + 1 + s) % 6])
      ground(x, -32.5, 1.56, 3, 0.041, 0xffffff, 'shade')
      ground(x + s * 0.5, -32.5, 0.052, 2.4, 0.026, 0xffefc9)
    }
    for (const [x, z, h] of [
      [13, -35, 7.3],
      [21, -47, 9.5],
      [26, -56, 10.4],
      [34, -66, 8.8],
    ]) {
      tree(...at(x * s, z), h, h * 0.84, true)
    }
    ground(s * 6.6, -37.9, 8.7, 4, 0.04, 0xffffff, 'shade')
  }
  for (const [x, z] of [
    [-24, -13],
    [-42, -13],
    [-65, -31],
    [21, -31],
    [22, -37],
    [30, -44],
    [35, -51],
  ])
    tree(...at(x, z), 8, 6.2, true)
  for (const [x, z] of pasarCabs) ground(x, z, 3.2, 4.3, 0.043, 0xffffff, 'shade')
  streetCarts(
    kit,
    local,
    (x, y, z, w, h, key) => face(x, y, z, w, h, 0xffffff, key),
    at,
    pasarAxis,
    pasarCarts,
  )
}
