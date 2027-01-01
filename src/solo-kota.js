// Sangkrah. The through track and centre door define the local frame.
// Looking at the street facade, +x is right and +z points toward the street.
const angle = Math.atan2(45.3, 62.1)
const a = Math.cos(angle),
  b = Math.sin(angle)
const baseX = 1795.4,
  baseZ = 607.6 + ((baseX - 1762.5) * b) / a
export const stationPoint = (x, z) => [baseX - a * x + b * z, baseZ - b * x - a * z]

export function soloKota({ quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, parked }) {
  const point = (x, y, z) => {
    const [u, v] = stationPoint(x, z)
    return [u, y, v]
  }
  const plaster = 0xfff9e9,
    shadow = 0xd9d5c9,
    iron = 0x30393c,
    glass = 0x233136,
    steel = 0x899294,
    edge = 0x76432e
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
    strip(...stationPoint(x - w / 2, z), -a, -b, 0, 0, w, d, h, c, m)
  function block(x, y, z, w, h, d, c, m = 'flat') {
    const layer = (level) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => point(x + (i * w) / 2, level, z + (j * d) / 2))
    const bottom = layer(y),
      top = layer(y + h)
    quad('flat', c, ...top)
    if (y > 0.05) quad('flat', c, ...bottom)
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
  mat(
    'staPlaque',
    texture(1024, 224, (c) => {
      c.fillStyle = '#fff7df'
      c.fillRect(0, 0, 1024, 224)
      c.strokeStyle = '#163857'
      c.lineWidth = 13
      c.beginPath()
      for (const p of [
        [48, 11],
        [976, 11],
        [1013, 48],
        [1013, 176],
        [976, 213],
        [48, 213],
        [11, 176],
        [11, 48],
      ])
        c.lineTo(...p)
      c.closePath()
      c.stroke()
      c.font = '900 183px monospace'
      c.textAlign = 'center'
      c.fillStyle = '#153b5e'
      c.fillText('SOLO-KOTA', 512, 177, 896)
    }),
  )
  sign('staClock', 'S E L A M A T   D A T A N G', '#201e22', '#ff3724', 98)
  sign('staTicket', 'LOKET     •     TIKET', '#183250', '#fff8e2', 103)
  sign('staRear', 'Solo Kota   +98 m', '#faf8ee', '#1d3d60', 129)
  sign('staExit', 'KELUAR     ↑', '#ffcc36', '#22272c', 132)
  sign('staPlatform', 'PERON     ↑', '#162e52', '#ffffff', 129)
  // Rounded fieldstone, fitted together with narrow mortar joints.
  let seed = 1922
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  mat(
    'staStone',
    texture(
      512,
      256,
      (c) => {
        c.fillStyle = '#e7e1d5'
        c.fillRect(0, 0, 512, 256)
        const points = Array.from({ length: 4 }, (_, j) =>
          Array.from({ length: 8 }, (_, i) => [
            (i + 0.5 * (j % 2) + 0.5 * random()) * 64,
            (j + 0.55 * random()) * 64,
          ]),
        )
        const at = (i, j) => {
          const [x, y] = points[(j + 4) % 4][(i + 8) % 8]
          return [x + Math.floor(i / 8) * 512, y + Math.floor(j / 4) * 256]
        }
        // Clip each stone to the bisectors of neighbouring centres.
        for (let j = -1; j <= 4; j++)
          for (let i = -1; i <= 8; i++) {
            const [x, y] = at(i, j)
            let poly = [
              [-86, -86],
              [86, -86],
              [86, 86],
              [-86, 86],
            ]
            for (let k = -1; k <= 1; k++)
              for (let h = -1; h <= 1; h++) {
                if (!k && !h) continue
                const [u, v] = at(i + k, j + h),
                  dx = u - x,
                  dy = v - y
                const dist = (p) => dx * p[0] + dy * p[1] - (dx * dx + dy * dy) * 0.5
                poly = poly.flatMap((p, t) => {
                  const q = poly[(t + 1) % poly.length],
                    d = dist(p),
                    e = dist(q),
                    out = d <= 0 ? [p] : []
                  if (d < 0 !== e < 0) out.push(p.map((n, l) => n + ((q[l] - n) * d) / (d - e)))
                  return out
                })
              }
            c.beginPath()
            for (const [u, v] of poly) c.lineTo(x + 0.88 * u, y + 0.88 * v)
            c.closePath()
            c.lineJoin = 'round'
            c.lineWidth = 3
            c.strokeStyle = c.fillStyle = ['#28292c', '#343333', '#3a3834', '#21242a'][
              Math.floor(4 * random())
            ]
            c.fill()
            c.stroke()
          }
      },
      true,
    ),
  )
  mat(
    'staBallast',
    texture(
      256,
      256,
      (c) => {
        c.fillStyle = '#4c4844'
        c.fillRect(0, 0, 256, 256)
        for (let i = 0; i < 3600; i++) {
          const x = random() * 256,
            y = random() * 256,
            r = 1 + random() * 4
          c.fillStyle = ['#776e67', '#716e67', '#494545', '#aaa197', '#535151'][Math.floor(5 * random())]
          c.beginPath()
          c.moveTo(x, y - r)
          c.lineTo(x + r, y)
          c.lineTo(x - r * 0.45, y + r)
          c.lineTo(x - r, y)
          c.fill()
        }
      },
      true,
    ),
  )
  mat(
    'staTiles',
    texture(
      512,
      512,
      (c) => {
        for (let j = 0; j < 16; j++)
          for (let i = 0; i < 16; i++) {
            const x = i * 32,
              y = j * 32
            const g = c.createLinearGradient(x, y, x + 32, y)
            g.addColorStop(0, '#783620')
            g.addColorStop(0.22, '#d57951')
            g.addColorStop(0.59, '#b4532f')
            g.addColorStop(1, '#8f3e27')
            c.fillStyle = g
            c.fillRect(x, y, 32, 32)
            c.fillStyle = 'rgba(40,26,17,' + random() ** 4 * 0.6 + ')'
            c.fillRect(x, y, 32, 32)
            c.fillStyle = '#3419078c'
            c.fillRect(x, y, 32, 3)
          }
      },
      true,
    ),
  )
  mat(
    'staVent',
    texture(256, 256, (c) => {
      c.fillStyle = '#fff9e9'
      c.fillRect(0, 0, 256, 256)
      for (const [r, color] of [
        [127, '#cbc5b9'],
        [116, '#66635f'],
        [108, '#1c2326'],
      ]) {
        c.fillStyle = color
        c.beginPath()
        c.arc(128, 128, r, 0, 2 * Math.PI)
        c.fill()
      }
      c.clip()
      c.fillStyle = '#646664'
      for (let i = 31; i < 246; i += 28) {
        c.fillRect(i, 0, 5, 256)
        c.fillRect(0, i, 256, 5)
      }
    }),
  )
  const sides = [-1, 1]
  ground(0, 23.9, 72, 25, 0.009, 0xfffcf1, 'pavers')
  ground(0, 8.5, 45, 4.7, 0.021, 0xf5f3e6, 'pavers')
  ground(0, 17, 3, 15, 0.042, 0xeeeae2)
  // An open passage between two wings. Front portico projects four metres.
  for (const s of sides) {
    for (const [x, z, w, d] of [
      [9.45, 15.35, 16.05, 9.05],
      [2.7, 21.72, 2.56, 4.02],
    ]) {
      block(s * x, 0, z, w, 4.36, d, plaster)
      block(s * x, 0, z, w + 0.06, 1.05, d + 0.065, 0xffffff, 'staStone')
      block(s * x, 1, z, w + 0.1, 0.09, d + 0.11, 0x676967)
      solid(s * x, z, w, d)
    }
    // Ticket window and sill inside the through hall.
    block(s * 1.414, 1.09, 17.3, 0.05, 1.36, 2.35, glass)
    block(s * 1.34, 1.05, 17.3, 0.25, 0.065, 2.55, iron)
    for (const z of [16.15, 17.3, 18.45]) block(s * 1.37, 1.09, z, 0.055, 1.4, 0.046, steel)
    const panel = (z, y) => point(s * 1.38, y, 17.3 + s * z)
    quad('staTicket', 0xffffff, panel(-1, 2.56), panel(1, 2.56), panel(1, 2.96), panel(-1, 2.96))
    for (const j of [5.5, 8.1, 10.7, 13.3, 15.9]) {
      face(s * j, 3.02, 19.894, 0.91, 0.91, 0xffffff, 'staVent')
      face(-s * j, 3.02, 10.807, -0.91, 0.91, 0xffffff, 'staVent')
    }
    for (const x of [6.85, 12.15, 15.8]) {
      for (const [z, n] of [
        [19.88, 1],
        [10.82, -1],
      ]) {
        block(x * s, 0.98, z, 2.04, 1.69, 0.12, shadow)
        face(x * s, 1.075, z + n * 0.07, 1.86, 1.51, glass)
        for (let i = -4; i <= 4; i++) block(x * s + i * 0.212, 1.06, z + n * 0.095, 0.026, 1.53, 0.026, iron)
        for (let i = 0; i < 4; i++) block(x * s, 1.11 + i * 0.47, z + n * 0.1, 1.86, 0.034, 0.03, steel)
        block(x * s, 1, z + n * 0.12, 2.08, 0.09, 0.29, shadow)
      }
    }
    block(17.5 * s, 0.97, 15.4, 0.08, 1.61, 3.2, glass)
    for (let j = -6; j <= 6; j++) block(17.56 * s, 0.95, 15.4 + j * 0.25, 0.054, 1.65, 0.032, steel)
    // Shutters on the platform side.
    face(4 * s, 0, 10.775, 1.52, 2.56, glass)
    for (const k of sides) block(4 * s + 0.995 * k, 0.04, 10.71, 0.54, 2.48, 0.09, steel)
    block(s * 3.98, 3.96, 21.84, 0.12, 0.12, 3.87, iron)
    beam([s * 4, 3.86, 21.28], [s * 4, 4.26, 24.46], 0.033, steel)
  }
  block(0, 3, 17.26, 2.88, 1.39, 12.96, plaster)
  for (const z of [13, 17, 21]) block(0, 2.96, z, 1.15, 0.046, 0.24, 0xfffce8)
  block(0, 3.36, 23.79, 2.98, 0.7, 0.09, shadow)
  face(0, 3.38, 23.845, 2.94, 0.65, 0xffffff, 'staPlaque')
  face(0, 3.024, 23.807, 2.12, 0.29, 0xffffff, 'staClock')
  face(0, 3.08, 10.762, -3.41, 0.67, 0xffffff, 'staRear')
  face(0, 2.45, 11, -1.52, 0.34, 0xffffff, 'staExit')
  face(0, 2.45, 11.025, 1.52, 0.34, 0xffffff, 'staPlatform')
  // Tiled hall, blue entrance mat, accessible ramp and painted step edges.
  for (let j = 0; j < 22; j++) ground(0, 10.91 + j * 0.58, 2.84, 0.012, 0.046, 0xb9b6ae)
  for (const x of [-0.87, -0.29, 0.29, 0.87]) ground(x, 17, 0.012, 13.1, 0.047, 0xb9b6ae)
  ground(0, 23.34, 1.35, 0.65, 0.05, 0x204560)
  for (const s of sides) {
    block(1.1 * s, 0.015, 24.04, 0.62, 0.062, 0.6, 0xc4bdb3)
    ground(1.1 * s, 24.3, 0.62, 0.06, 0.08, 0xf4c044)
  }
  ground(0, 24.11, 1.57, 0.86, 0.05, 0x494844)
  for (const s of sides) ground(s * 0.73, 24.11, 0.06, 0.86, 0.055, 0xe6b42f)
  for (const s of sides) beam([s * 0.64, 2.75, 11], [s * 0.64, 3.04, 11], 0.014, iron)
  // Long hipped roof with flared eaves, plus a smaller porch roof.
  function hip(cx, cz, w, d, h, rise) {
    const l = w - d * 0.88
    const pt = (s, t) => point(cx + s * w, h, cz + t * d)
    const peak = (s) => point(cx + s * l, h + rise, cz)
    for (const s of sides) {
      // Tile ridges run down each pitch, perpendicular to the eaves.
      const v = Math.hypot(d, rise) / 4.6
      tri('staTiles', 0xffffff, pt(-1, s), pt(1, s), peak(1), [-w / 3.6, 0, w / 3.6, 0, l / 3.6, v])
      tri('staTiles', 0xffffff, peak(1), peak(-1), pt(-1, s), [l / 3.6, v, -l / 3.6, v, -w / 3.6, 0])
      tri('staTiles', 0xffffff, pt(s, -1), pt(s, 1), peak(s), [-d / 3.6, 0, d / 3.6, 0, 0, v])
      for (const t of sides) bar(pt(s, t), peak(s), 0.115, edge)
      block(cx, h - 0.17, cz + d * s, 2 * w, 0.19, 0.15, 0x626765)
      block(cx + w * s, h - 0.17, cz, 0.15, 0.19, 2 * d, 0x626765)
    }
    bar(peak(-1), peak(1), 0.148, edge)
    for (const s of sides)
      beam([cx + s * l, h + rise, cz], [cx + s * (l + 0.4), h + rise + 0.105, cz], 0.121, edge)
    block(cx, h - 0.128, cz, w * 2, 0.12, d * 2, shadow)
  }
  hip(0, 15.35, 18.72, 5.78, 4.48, 3.46)
  hip(0, 21.45, 4.85, 3.67, 4.36, 2.15)
  // Drainpipes, kerb markings, seats and topiary.
  for (const s of sides) {
    beam([s * 16.94, 4.36, 20.88], [s * 16.94, 3.94, 20.07], 0.074, steel)
    beam([s * 16.94, 0, 20.07], [s * 16.94, 4, 20.07], 0.074, steel)
    for (const x of [9, 13]) {
      for (let j = -2; j <= 2; j++) {
        block(s * x + j * 0.58, 0.48, 10.04, 0.56, 0.075, 0.46, steel)
        block(s * x + j * 0.58, 0.51, 10.23, 0.56, 0.54, 0.069, iron)
      }
      for (const dx of [-1, 1]) block(s * x + dx, 0.02, 10.02, 0.09, 0.46, 0.45, iron)
      furniture.rectangle(...stationPoint(s * x, 10.05), a, b, 1.5, 0.31, 1.1)
    }
    for (const [x, z] of [
      [2.32, 10],
      [5.5, 21.1],
      [14, 21.2],
    ]) {
      block(x * s, 0, z, 0.62, 0.58, 0.62, 0x504d43)
      block(x * s, 0.52, z, 0.74, 0.1, 0.74, iron)
      tree(...stationPoint(s * x, z), 2.14, 1.6)
      furniture.circle(...stationPoint(s * x, z), 0.37, 1.28)
    }
  }
  for (let i = -36; i < 36; i++) ground(i * 0.5 + 0.25, 6.45, 0.498, 0.32, 0.037, i % 2 ? 0x1d2225 : 0xffce29)
  for (const x of [-13, -10.5, -8, 7.5, 10]) ground(x, 29, 0.072, 5, 0.024, 0xece9d7)
  for (const [x, z, c] of [
    [-7.2, 26.9, 0xe6ded1],
    [-9.2, 27, 0x18273d],
    [6.5, 26, 0x394145],
    [8.6, 26.8, 0xe4e3e2],
    [11, 27.1, 0x9e2d22],
  ])
    parked(...stationPoint(x, z), a, b, 1.17, c)
  flag(...stationPoint(-16, 24), a, b)
  // Ringed palms along the front pavement, pinnate leaflets on arching stems.
  for (const [x, z, h] of [
    [-10, 22.8, 7.6],
    [9.1, 22.5, 8.3],
    [15.8, 23.7, 7.1],
    [-19, 22, 7.9],
  ]) {
    furniture.circle(...stationPoint(x, z), 0.28, h)
    for (let i = 0; i < 24; i++) {
      const trunk = (t) => [x + 0.28 * t * t, h * t, z + 0.1 * t]
      beam(trunk(i / 24), trunk((i + 1) / 24), 0.21 - i * 0.0035, i % 3 === 0 ? 0x96816a : 0xb39a7a)
    }
    for (let i = 0; i < 13; i++) {
      const dir = i * 2.4,
        r = 2.5 + (i % 3) * 0.48
      const p = (t, w = 0) =>
        point(
          x + 0.28 + Math.cos(dir) * r * t - Math.sin(dir) * w,
          h + (3.6 + (i % 4) * 0.9) * t - (4.7 + (i % 3)) * t * t - Math.abs(w) * 0.7,
          z + 0.1 + Math.sin(dir) * r * t + Math.cos(dir) * w,
        )
      for (let j = 0; j < 12; j++) {
        const t = j / 12
        bar(p(t), p(t + 0.084), 0.026, 0x556232)
        for (const side of sides)
          tri(
            'flat',
            [0x497330, 0x647b38, 0x3f672c][i % 3],
            p(t),
            p(t + 0.1),
            p(t + 0.215, side * 0.49 * Math.sin((t + 0.12) * 2.8)),
          )
      }
    }
  }
  for (const x of [-45, -34, 38, 54, 64]) tree(...stationPoint(x, 17), 11, 10)
}
