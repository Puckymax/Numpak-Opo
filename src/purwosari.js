// A playable interpretation of Purwosari. Local +z faces the street.
// Keep the middle passage and both ends clear all the way to the platform.
export function purwosari({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture }) {
  const point = (x, y, z) => [x - 2640, y, z - 922]
  const cream = 0xfff6dd,
    trim = 0xe2d8bf,
    blue = 0x18334e,
    teal = 0x235053
  const wood = 0x603629,
    tile = 0xb45130,
    copper = 0xef8d33,
    iron = 0x283a3d
  const beam = (a, b, r, c) => bar(point(...a), point(...b), r, c)
  function face(x, y, z, w, h, c, material = 'flat') {
    quad(
      material,
      c,
      point(x - w / 2, y, z),
      point(x + w / 2, y, z),
      point(x + w / 2, y + h, z),
      point(x - w / 2, y + h, z),
    )
  }
  function block(x, y, z, w, h, d, c) {
    const corners = (level) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => point(x + (i * w) / 2, level, z + (j * d) / 2))
    const low = corners(y),
      high = corners(y + h)
    quad('flat', c, ...high)
    if (y > 0) quad('flat', c, ...low)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad('flat', c, low[i], low[j], high[j], high[i])
    }
  }
  function solid(x, z, w, d) {
    const [u, , v] = point(x - w / 2, 0, z - d / 2)
    colliders.push({
      x: u,
      z: v,
      u: u + w,
      v: v + d,
      p: [
        [u, v],
        [u + w, v],
        [u + w, v + d],
        [u, v + d],
      ],
    })
  }
  function paving(x, z, w, d, y, color, material) {
    strip(x - 2640 - w / 2, z - 922, 1, 0, 0, 0, w, d, y, color, material)
  }
  mat(
    'stationName',
    texture(1024, 162, (c) => {
      c.fillStyle = '#fffdf1'
      c.fillRect(0, 0, 1024, 162)
      c.fillStyle = '#ed732d'
      c.fillRect(0, 145, 1024, 17)
      c.fillStyle = '#172d50'
      c.font = 'bold 119px Arial'
      c.textAlign = 'center'
      c.fillText('PURWOSARI', 512, 116)
    }),
  )
  mat(
    'stationGuide',
    texture(768, 128, (c) => {
      c.fillStyle = '#173451'
      c.fillRect(0, 0, 768, 128)
      c.fillStyle = '#ffb546'
      c.font = 'bold 80px Arial'
      c.fillText('↑', 30, 86)
      c.fillStyle = 'white'
      c.font = 'bold 60px Arial'
      c.fillText('PERON    /    MASUK', 116, 86)
    }),
  )
  mat(
    'stationClock',
    texture(256, 256, (c) => {
      c.translate(128, 128)
      c.fillStyle = '#182937'
      c.fillRect(-128, -128, 256, 256)
      c.beginPath()
      c.arc(0, 0, 117, 0, Math.PI * 2)
      c.fillStyle = '#fff2cf'
      c.fill()
      c.fillStyle = '#182937'
      for (let i = 0; i < 12; i++) {
        c.fillRect(-5, -110, 10, 19)
        c.rotate(Math.PI / 6)
      }
      c.rotate(-Math.PI / 3)
      c.fillRect(-7, -62, 14, 69)
      c.rotate((2 * Math.PI) / 3)
      c.fillRect(-5, -88, 10, 100)
    }),
  )
  // Long tiled wings, shaded arcades, recessed timber windows and shutters.
  for (const sign of [-1, 1]) {
    const mid = sign * 14
    block(mid, 0, -7, 22, 5.55, 14, cream)
    solid(mid, -7, 22, 14)
    block(mid, 0, -7, 22.12, 1.06, 14.15, blue)
    block(mid, 1.06, -7, 22.16, 0.12, 14.2, copper)
    block(mid, 5.16, -7, 22.38, 0.36, 14.4, trim)
    for (const f of [-1, 1]) {
      const z = f === 1 ? 0.13 : -14.13
      for (let i = 0; i < 6; i++) {
        const x = sign * (4.85 + i * 3.62)
        block(x, 1.24, z, 2.09, 3.05, 0.22, wood)
        face(x, 1.35, z + f * 0.12, 1.87, 2.78, 0x304b52)
        for (const d of [-0.6, 0, 0.6]) block(x + d, 1.35, z + f * 0.15, 0.055, 2.78, 0.08, trim)
        for (const y of [2.35, 3.36, 3.93]) block(x, y, z + f * 0.15, 1.9, 0.063, 0.08, trim)
        block(x, 4.31, z, 2.47, 0.17, 0.56, trim)
        for (const d of [-1, 1]) {
          block(x + d * 1.32, 1.35, z, 0.49, 2.03, 0.15, teal)
          for (let j = 0; j < 11; j++)
            block(x + d * 1.32, 1.42 + j * 0.17, z + f * 0.09, 0.45, 0.04, 0.06, 0x457069)
        }
      }
      const eave = -7 + f * 11.6
      quad(
        'roof',
        tile,
        point(0, 5, eave),
        point(sign * 26, 5, eave),
        point(sign * 22, 9, -7),
        point(0, 9, -7),
        9,
        4,
      )
      beam([0, 5, eave], [sign * 26, 5, eave], 0.23, wood)
      beam([0, 4.79, eave], [sign * 26, 4.79, eave], 0.12, cream)
      beam([sign * 26, 5, eave], [sign * 22, 9, -7], 0.18, wood)
      for (let j = 0; j < 6; j++) {
        const x = sign * (5.5 + j * 3.9),
          z = -7 + f * 10.6
        block(x, 0, z, 0.44, 4.98, 0.44, cream)
        block(x, 0, z, 0.72, 1.03, 0.72, blue)
        block(x, 1, z, 0.8, 0.18, 0.8, trim)
        block(x, 4.43, z, 0.74, 0.45, 0.74, trim)
        solid(x, z, 0.72, 0.72)
        for (const d of [-1, 1]) beam([x, 3.81, z], [x + d, 4.88, z], 0.097, wood)
      }
    }
    tri(
      'roof',
      tile,
      point(sign * 26, 5, -18.6),
      point(sign * 26, 5, 4.6),
      point(sign * 22, 9, -7),
      [0, 0, 7, 0, 3.5, 3],
    )
    beam([0, 9, -7], [sign * 22, 9, -7], 0.21, wood)
    flag(-2640 + sign * 8, -914, sign, 0.18)
  }
  // Gabled ticket hall. A pedestrian can cross the hall in either direction.
  block(0, 5.15, -6, 11.7, 2.07, 24, cream)
  for (const z of [6.02, -18.02]) {
    tri('flat', cream, point(-5.85, 7.21, z), point(5.85, 7.21, z), point(0, 11.4, z))
    for (const sign of [-1, 1]) {
      const x = sign * 4.77
      block(x, 0, z, 1.27, 7.2, 1.07, cream)
      block(x, 0, z, 1.42, 1.18, 1.2, blue)
      block(x, 1.17, z, 1.55, 0.17, 1.32, trim)
      solid(x, z, 1.42, 1.2)
      beam([sign * 3.95, 7.5, z], [0, 10.35, z], 0.105, teal)
      for (let i = 1; i <= 4; i++)
        beam([sign * i * 0.75, 7.46, z], [sign * i * 0.75, 10.35 - i * 0.54, z], 0.075, teal)
    }
    const f = z > 0 ? 1 : -1
    block(0, 5.31, z + f * 0.59, 9.24, 1.75, 0.32, blue)
    if (f > 0) {
      face(0, 5.46, z + 0.77, 9, 1.42, 0xffffff, 'stationName')
      face(0, 7.66, z + 0.24, 1.8, 1.8, 0xffffff, 'stationClock')
    } else {
      quad(
        'stationName',
        0xffffff,
        point(4.5, 5.46, z - 0.77),
        point(-4.5, 5.46, z - 0.77),
        point(-4.5, 6.88, z - 0.77),
        point(4.5, 6.88, z - 0.77),
      )
    }
  }
  for (const sign of [-1, 1]) {
    quad(
      'roof',
      tile,
      point(sign * 6.65, 6.86, 7.36),
      point(sign * 6.65, 6.86, -19.5),
      point(0, 11.5, -19.5),
      point(0, 11.5, 7.36),
      9,
      3,
    )
    for (const z of [7.36, -19.5]) {
      beam([sign * 6.65, 6.86, z], [0, 11.5, z], 0.25, wood)
      beam([sign * 6.3, 6.84, z], [0, 11.18, z], 0.115, cream)
    }
    block(sign * 3.16, 0, -7, 0.22, 4.97, 14.1, teal)
    block(sign * 3.01, 1.04, -6, 0.26, 0.15, 8, wood)
    for (let i = 0; i < 4; i++) block(sign * 3.01, 1.2, -9 + 2 * i, 0.14, 1.52, 1.77, 0x182b32)
    beam([sign * 1.7, 4.4, 4.6], [sign * 1.7, 5.18, 4.6], 0.035, iron)
  }
  face(0, 3.75, 4.6, 4.6, 0.76, 0xffffff, 'stationGuide')
  for (const x of [-12, -5, 5, 12]) lamp(point(x, 0.3, 3), 'wash')
  paving(0, 0, 57, 44, 0.014, 0xfff1dc, 'pavers')
  paving(0, -7, 6, 26, 0.017, 0xeaeae7, 'walk')
  paving(0, -3, 0.45, 38, 0.023, 0xe7a331, 'paint')
  paving(0, -22, 58, 0.45, 0.023, 0xe7a331, 'paint')
  for (const s of [-1, 1]) {
    paving(s * 29, -25.5, 0.45, 7.5, 0.023, 0xe7a331, 'paint')
    for (const x of [3, 5, 7, 9, 11]) {
      const u = x * s
      block(u, 0, 17, 0.22, 0.87, 0.22, iron)
      block(u, 0.67, 17, 0.23, 0.09, 0.23, copper)
      furniture.circle(-2640 + u, -905, 0.17, 1)
    }
    for (const x of [13, 20, 27]) {
      const u = s * x
      block(u, 0, 12, 5, 0.48, 2.25, 0x958674)
      block(u, 0.48, 12, 5.24, 0.14, 2.48, trim)
      block(u, 0.62, 12, 4.83, 0.12, 2.04, 0x607231)
      solid(u, 12, 5.23, 2.48)
      tree(-2640 + u, -910, 11 + x / 7, 8.6, true)
      for (let i = 0; i < 25; i++) {
        const a = u - 2 + i / 6,
          h = 0.89 + 0.1 * Math.sin(i * 41)
        beam([a, 0.7, 12.8], [a, h, 12.8], 0.14, 0x41642f)
        beam([a, h, 12.8], [a, h + 0.09, 12.8], 0.095, i % 3 ? 0xe5783b : 0xf7c469)
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (17 + 3.6 * i)
      paving(x, 18, 0.09, 5.5, 0.028, 0xffffff, 'paint')
      for (let j = 0; j < 3; j++) block(x + j * s * 1.2, 0, 15.22, 1.2, 0.19, 0.3, j % 2 ? cream : iron)
    }
    for (const x of [37, 48, 59, 73]) {
      tree(-2640 + s * x, -935, 12 + Math.sin(x) * 3)
      tree(-2640 + s * x, -969, 11 + Math.cos(x) * 4)
    }
  }
}
