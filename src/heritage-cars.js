import { heritagePoint as at, heritageAxis } from './heritage-layout.mjs'

// Stationary exhibits, in court coordinates. Cross sections run from boot to bonnet.
export function collection({ point: p, block, beam, ground, face, sign }, { quad, tri, furniture }) {
  const chrome = 0xdde1df,
    tyre = 0x191a1d,
    glass = 0x324048,
    ivory = 0xfaf1d5
  sign('exhibit', 'AD  1948', '#16191b', '#eee9d7', 144)
  for (const [x, z, paint, top] of [
    [10, 20, 0x874128, 0xd3a976],
    [11.8, 37, 0x262532, ivory],
    [10.6, 54, 0x254435, 0x395645],
  ]) {
    ground(x, z, 3.9, 7.65, 0.036, 0xffffff, 'shade')
    furniture.rectangle(...at(x, z), ...heritageAxis, 1.09, 2.62, 1.81)
    const line = (u, y, d, v, h, t, r, c) => beam([x + u, y, z + d], [x + v, h, z + t], r, c)
    const skin = (rings, c) => {
      for (let j = 1; j < rings.length; j++) {
        const [v, w] = [rings[j - 1], rings[j]]
        for (let k = 1; k < v.length; k++) quad('flat', c, v[k - 1], v[k], w[k], w[k - 1])
      }
    }
    const shell = (u, bottom, profile, c) =>
      skin(
        profile.map(([d, w, h]) =>
          [
            [-1, bottom],
            [-1, h - 0.21],
            [-0.89, h - 0.08],
            [-0.68, h - 0.018],
            [0, h],
            [0.68, h - 0.018],
            [0.89, h - 0.08],
            [1, h - 0.21],
            [1, bottom],
          ].map(([s, y]) => p(x + u + w * s, y, z + d)),
        ),
        c,
      )
    shell(
      0,
      0.33,
      [
        [-2.4, 0.51, 0.61],
        [-2.22, 0.81, 0.94],
        [-1.74, 0.86, 1.06],
        [0.86, 0.84, 1.17],
        [1.87, 0.55, 1.07],
        [2.27, 0.5, 0.95],
        [2.34, 0.49, 0.62],
      ],
      paint,
    )
    shell(
      0,
      1.01,
      [
        [-1.73, 0.67, 1.25],
        [-1.17, 0.73, 1.73],
        [-0.14, 0.72, 1.79],
        [0.54, 0.68, 1.73],
        [0.97, 0.75, 1.28],
      ],
      glass,
    )
    shell(
      0,
      1.55,
      [
        [-1.26, 0.68, 1.77],
        [-0.88, 0.74, 1.84],
        [0.26, 0.74, 1.84],
        [0.59, 0.69, 1.78],
      ],
      top,
    )
    quad(
      'flat',
      glass,
      p(x - 0.78, 1.13, z + 0.98),
      p(x + 0.78, 1.13, z + 0.98),
      p(x + 0.65, 1.65, z + 0.56),
      p(x - 0.65, 1.65, z + 0.56),
    )
    line(0, 1.13, 0.98, 0, 1.67, 0.54, 0.023, chrome)
    line(0, 1.17, 0.84, 0, 1.06, 2.02, 0.026, chrome)
    block(x, 0.36, z + 2.37, 1.16, 0.53, 0.14, tyre)
    for (let i = 0; i < 6; i++) block(x, 0.4 + i * 0.087, z + 2.46, 1.32 - 0.045 * i, 0.035, 0.05, chrome)
    for (const s of [-1, 1]) {
      for (const d of [-1.53, 1.55]) {
        const u = 0.79 * s
        shell(
          u,
          0.38,
          [
            [d - 0.9, 0.14, 0.64],
            [d - 0.52, 0.26, 0.91],
            [d, 0.3, 1],
            [d + 0.54, 0.28, 0.95],
            [d + 0.75, 0.2, 0.82],
            [d + 0.76, 0.19, 0.61],
          ],
          paint,
        )
        const rim = (i, r, offset) =>
          p(x + offset * s, 0.42 + r * Math.sin((i * Math.PI) / 10), z + d + r * Math.cos((i * Math.PI) / 10))
        for (const [r, a, t, b, c] of [
          [0.405, 0.79, 0.405, 1.036, tyre],
          [0.405, 1.036, 0.32, 1.06, tyre],
          [0.32, 1.06, 0.23, 1.07, ivory],
          [0.23, 1.07, 0.19, 1.08, tyre],
          [0.19, 1.08, 0, 1.115, chrome],
        ]) {
          for (let j = 0; j < 20; j++)
            quad('flat', c, rim(j, r, a), rim(j + 1, r, a), rim(j + 1, t, b), rim(j, t, b))
        }
        block(x, 0.3, z + 2.46 * Math.sign(d), 1.99, 0.13, 0.16, chrome)
      }
      const bulb = (i, r, d) =>
        p(x + s * 0.815 + r * Math.cos((i * Math.PI) / 9), 0.76 + r * Math.sin((i * Math.PI) / 9), z + d)
      for (let i = 0; i < 18; i++) {
        quad(
          'flat',
          chrome,
          bulb(i, 0.175, 2.28),
          bulb(i + 1, 0.175, 2.28),
          bulb(i + 1, 0.137, 2.35),
          bulb(i, 0.137, 2.35),
        )
        tri('flat', ivory, bulb(i, 0.137, 2.35), bulb(i + 1, 0.137, 2.35), bulb(0, 0, 2.39))
      }
      for (const [d, t] of [
        [-1.67, -1.09],
        [-0.24, -0.26],
        [0.96, 0.53],
      ])
        line(0.759 * s, 1.09, d, 0.693 * s, 1.66, t, 0.046, top)
      line(0.86 * s, 1, -1.7, 0.857 * s, 1.06, 0.86, 0.034, chrome)
      block(x + s * 0.85, 0.39, z, 0.24, 0.07, 1.97, chrome)
      block(x + s * 0.875, 0.9, z - 0.04, 0.046, 0.043, 0.23, chrome)
      block(x + s * 0.79, 0.57, z - 2.44, 0.17, 0.16, 0.056, 0xb22124)
    }
    face(x, 0.23, z + 2.548, 0.52, 0.145, 0xffffff, 'exhibit')
  }
}
