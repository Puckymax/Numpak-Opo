import * as T from 'three'
export const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  clamp = T.MathUtils.clamp,
  V = T.Vector3
let seed = 1991
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const pick = (a) => a[Math.floor(rnd() * a.length)]
export function texture(w, h, fn, repeat = false) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 1
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function edges(p, cb) {
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [u, v] = p[i],
      l = Math.hypot(u - x, v - z)
    if (l) cb(x, z, (u - x) / l, (v - z) / l, l)
  }
}
export const along = (x, z, a, b, d, s) => [x + a * d - b * s, z + b * d + a * s]
export function nearest(x, z, list) {
  let best = { dist: Infinity }
  for (const r of list) {
    let d = clamp((x - r.x) * r.a + (z - r.z) * r.b, 0, r.l),
      u = r.x + r.a * d,
      v = r.z + r.b * d,
      dist = Math.hypot(x - u, z - v)
    if (dist < best.dist) best = { ...r, dist, u, v, d }
  }
  return best
}
function facade(style) {
  return texture(
    512,
    512,
    (c) => {
      let wall = pick(['#ebddc9', '#e7e4d9', '#f2efdf', '#e9b885', '#d2dfde', '#9bb8bb']),
        glass = style % 3 === 0
      const rect = (col, ...p) => {
        c.fillStyle = col
        c.fillRect(...p)
      }
      rect(wall, 0, 0, 512, 512)
      for (let i = 0; i < 2; i++) {
        const a = i * 256,
          w = glass ? 252 : 172,
          m = a + (256 - w) / 2,
          y = glass ? 2 : 94,
          h = glass ? 486 : 284
        rect('#0003', m - 4, y - 3, w + 8, h + 18)
        rect('#414444', m, y, w, h)
        let g = c.createLinearGradient(0, y, 0, y + h)
        g.addColorStop(0, '#21323d')
        g.addColorStop(0.53, pick(['#627583', '#76858b', '#45545b']))
        g.addColorStop(1, '#23313b')
        rect(g, m + 8, y + 8, w - 16, h - 16)
        if (!glass && rnd() < 0.42) rect('#efe6cf82', m + 9, y + 9, w * 0.35, h - 18)
        rect('#26343c', m + w / 2 - 4, y, 8, h)
        rect('#1d272e', m, y + 66, w, 7)
        rect('#1114', m, y, w, 25)
      }
      rect('#0003', 0, 0, 512, 30)
      rect('#0003', 0, 475, 512, 37)
      rect('#ffffff80', 0, 475, 512, 7)
      for (let j = 0; j < 17000; j++)
        rect(rnd() < 0.5 ? '#fff1' : '#0001', rnd() * 512, rnd() * 512, 1, 2)
    },
    true,
  )
}
function canopy() {
  return texture(1024, 768, (c) => {
    for (let k = 0; k < 240; k++) {
      let ang = rnd() * PI * 2,
        r = Math.sqrt(rnd()),
        x = 510 + cos(ang) * r * 375,
        y = 395 + sin(ang) * r * 255
      let light = 1 - y / 740 + rnd() * 0.36
      for (let i = 0; i < 490; i++) {
        let a = rnd() * PI * 2,
          b = Math.sqrt(rnd()) * (0.78 + rnd() * 0.22),
          dx = b * cos(a) * 125,
          dy = sin(a) * b * 110
        let br = light - dy * 0.004 + rnd() * 0.36
        c.fillStyle =
          'hsl(' +
          (69 + rnd() * 31) +
          ', ' +
          (30 + rnd() * 35) +
          '%,' +
          clamp(br * 37 - 3, 12, 65) +
          '%)'
        c.beginPath()
        c.ellipse(x + dx, y + dy, 3 + rnd() * 7, 1 + rnd() * 5, a + 1, 0, PI * 2)
        c.fill()
      }
    }
  })
}
// Static city geometry is batched by material and culled in local blocks.
export function makeCity(scene, data, asphalt) {
  const mats = {},
    cells = new Map(),
    roads = [],
    main = [],
    major = [],
    colliders = []
  function mat(key, map = null, opts = {}) {
    mats[key] = new T.MeshLambertMaterial({ map, side: T.DoubleSide, vertexColors: true, ...opts })
    return key
  }
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping
  asphalt.anisotropy = 2
  mat('asphalt', asphalt)
  mat('flat')
  mat('trees', canopy(), { alphaTest: 0.43 })
  for (let i = 0; i < 6; i++) mat('b' + i, facade(i))
  const col = new T.Color()
  function tri(m, c, p, q, r, uv = [0, 0, 1, 0, 1, 1]) {
    const key = Math.floor(p[0] / 130) + ',' + Math.floor(p[2] / 130)
    let cell = cells.get(key)
    if (!cell) {
      cell = {}
      cells.set(key, cell)
    }
    let g = (cell[m] ??= { pos: [], uv: [], color: [] })
    g.pos.push(...p, ...q, ...r)
    g.uv.push(...uv)
    col.set(c)
    for (let j = 0; j < 3; j++) g.color.push(col.r, col.g, col.b)
  }
  function quad(m, c, p, q, r, s, w = 1, h = 1) {
    tri(m, c, p, q, r, [0, 0, w, 0, w, h])
    tri(m, c, r, s, p, [w, h, 0, h, 0, 0])
  }
  function strip(x, z, a, b, d, s, l, w, y, c, m = 'flat') {
    const pt = (f, t) => {
      let [u, v] = along(x, z, a, b, d + f * l, s + t * w)
      return [u, y, v]
    }
    quad(
      m,
      c,
      pt(0, 0.5),
      pt(1, 0.5),
      pt(1, -0.5),
      pt(0, -0.5),
      m === 'asphalt' ? l / 11 : 1,
      m === 'asphalt' ? w / 11 : 1,
    )
  }
  function wall(x, z, u, v, y, h, c, m = 'flat', w = 1, n = 1) {
    quad(m, c, [x, y, z], [u, y, v], [u, y + h, v], [x, y + h, z], w, n)
  }
  function bar(p, q, r, c) {
    const a = new V(...p),
      b = new V(...q),
      dir = b.clone().sub(a).normalize(),
      u = new V(Math.abs(dir.y) > 0.9 ? 1 : 0, Math.abs(dir.y) > 0.9 ? 0 : 1, 0)
        .cross(dir)
        .normalize()
        .multiplyScalar(r),
      v = dir.clone().cross(u)
    const point = (base, i) =>
      base
        .clone()
        .addScaledVector(u, cos((i * PI) / 2))
        .addScaledVector(v, sin((i * PI) / 2))
        .toArray()
    for (let i = 0; i < 4; i++)
      quad('flat', c, point(a, i), point(a, i + 1), point(b, i + 1), point(b, i))
  }
  function tree(x, z, h) {
    const stem = h * 0.62,
      r = h * 0.53
    bar([x, 0, z], [x + 0.3, stem, z], h * 0.026, 0x55433a)
    for (let j = 0; j < 3; j++) {
      let angle = (j * PI) / 3 + rnd() * 0.28,
        a = cos(angle),
        b = sin(angle)
      bar([x, stem * 0.62, z], [x + a * r * 0.65, stem * 1.18, z + b * r * 0.65], h * 0.014, 0x574737)
      wall(
        x - a * r,
        z - b * r,
        x + a * r,
        z + b * r,
        h * (0.365 + j * 0.065),
        r * 1.45,
        j === 0 ? 0x879278 : 0xffffff,
        'trees',
      )
    }
  }
  function fill(p, y, c, roof = false) {
    const points = p.map(([x, z]) => new T.Vector2(x, z))
    for (const f of T.ShapeUtils.triangulateShape(points, [])) {
      const pt = (i) => [p[i][0], y, p[i][1]]
      tri('flat', c, pt(f[0]), pt(f[1]), pt(f[2]))
    }
  }
  for (let x = -1320; x < 1340; x += 100)
    for (let z = -1100; z < 1160; z += 100) strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xa8a89b)

  for (const p of data.parks) fill(p, -0.015, 0x759749)
  for (const [n, w, p] of data.roads)
    edges(p, (x, z, a, b, l) => {
      const seg = { n, w, x, z, a, b, l }
      roads.push(seg)
      if (w >= 7) major.push(seg)
      const sr = n === 'Jl. Slamet Riyadi' && x < 960
      if (sr) main.push(seg)
      let y = 0.001 * w
      if (w >= 7) strip(x, z, a, b, -0.3, 0, l + 0.6, sr ? 25 : w + 5, -0.007, 0xb5afa2)
      if (sr)
        for (let side of [-1, 1]) {
          for (let i = 0; i < l; i += 1.9)
            strip(x, z, a, b, i, side * 9.98, 0.032, 4.9, -0.003, 0x726e65)
          strip(x, z, a, b, 0, side * 8.55, l, 0.36, -0.002, 0xcca85a)
        }
      strip(x, z, a, b, -0.29, 0, l + 0.58, w, y, w >= 7 ? 0xe3e6eb : 0xe4e1dc, 'asphalt')
      if (w >= 8) {
        for (const s of [-1, 1]) strip(x, z, a, b, 0, s * (w / 2 - 0.38), l, 0.11, 0.028, 0xf4eddb)
        if (!sr)
          for (let d = 0; d < l; d += 8)
            strip(x, z, a, b, d, 0, Math.min(l - d, 3.5), 0.105, 0.029, 0xf4ebc5)
      }
    })
  main.sort((a, b) => a.x - b.x)
  const mainAt = (x, s = 0) => {
    const r = main.find((r) => r.x + r.a * r.l >= x) || main.at(-1)
    return [...along(r.x, r.z, r.a, r.b, (x - r.x) / r.a, s), r.a, r.b]
  }
  for (const p of data.rails)
    edges(p, (x, z, a, b, l) => {
      for (let d = 0; d < l; d += 0.84) strip(x, z, a, b, d, 0, 0.16, 1.92, 0.033, 0x574d44)
      for (const s of [-0.55, 0.55]) {
        strip(x, z, a, b, 0, s, l, 0.18, 0.038, 0x2a2826)
        strip(x, z, a, b, 0, s, l, 0.08, 0.044, 0xbab8ad)
      }
    })
  const shops = [
    'BATIK SOLO',
    'SOTO AYAM',
    'TOKO MAKMUR',
    'ES TEH • SOLO',
    'NASI LIWET',
    'APOTEK',
    'SATE AYAM',
    'KOPI  SEDUH',
    'BAKSO URAT',
    'TOKO EMAS',
    'AYAM GORENG',
    'BAKPIA SOLO',
    'WARUNG BU RINI',
    'BENGKEL',
    'TOKO BUKU',
    'ANGKRINGAN',
  ]
  function sign(key, text, bg, fg = '#ffffff') {
    return mat(
      key,
      texture(512, 96, (c) => {
        c.fillStyle = bg
        c.fillRect(0, 0, 512, 96)
        c.fillStyle = fg
        c.font = '900 58px Arial'
        c.textAlign = 'center'
        c.fillText(text, 256, 69, 486)
        c.fillRect(0, 4, 512, 3)
        c.fillRect(0, 89, 512, 3)
      }),
    )
  }
  shops.forEach((s, i) =>
    sign(
      's' + i,
      s,
      pick(['#c32f23', '#164b50', '#235894', '#952f26', '#216242', '#293346', '#be5d1f']),
    ),
  )
  for (const [h, name, p] of data.buildings) {
    const [cx, cz] = p[0],
      near = Math.abs(cz - 0.306 * cx + 43) < 75
    let m = 'b' + pick([1, 2, 4, 5, 1, 2, 5, 0, 3])
    const tint = pick([0xfffbee, 0xffe0bd, 0xe7eee7, 0xe9e2d7, 0xffefdc])
    let xs = p.map((k) => k[0]),
      zs = p.map((k) => k[1])
    colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
    fill(p, h, pick([0x9e573e, 0xc67147, 0x99573e, 0x979596, 0x8c4433]))
    for (let j = 0; j < p.length; j++) {
      const [x, z] = p[j],
        [u, v] = p[(j + 1) % p.length],
        l = Math.hypot(u - x, v - z)
      wall(
        x,
        z,
        u,
        v,
        0,
        h,
        tint,
        m,
        Math.max(0.5, Math.round(l / 4.5)),
        Math.max(1, Math.round(h / 3.6)),
      )
      if (near && l > 4 && Math.abs((u - x) / l) > 0.81) {
        const side = z - 0.306 * x + 43 < 0 ? 1 : -1
        let d = side * 0.16
        if ((u - x) * side < 0)
          wall(u, v + d, x, z + d, 2.6, 1.15, 0xffffff, 's' + Math.floor(rnd() * shops.length))
        else wall(x, z + d, u, v + d, 2.6, 1.15, 0xffffff, 's' + Math.floor(rnd() * shops.length))
        quad(
          'flat',
          pick([0x852819, 0xd8d0c0, 0x426957]),
          [x, 2.7, z],
          [u, 2.7, v],
          [u, 2.45, v + side * 1.35],
          [x, 2.45, z + side * 1.35],
        )
        wall(x, z, u, v, h, 0.25, 0xf5e5cd)
      }
    }
  }
  const junctions = [-985, -665, -540, -296, -16, 212, 353, 482, 960]
  const close = (x, r) => junctions.some((j) => Math.abs(j - x) < r)
  function pole(x, z, a, b, side) {
    const tip = (d, s, y) => [x + a * d - b * s, y, z + b * d + a * s]
    bar(tip(0, 0, 0), tip(0, 0, 8), 0.126, 0x313e3d)
    bar(tip(0, 0, 6.4), tip(0, -side * 1.3, 7.8), 0.07, 0x2a3739)
    bar(tip(0, 0, 7.8), tip(0, -side * 3.25, 8.2), 0.072, 0x283a3f)
    bar(tip(0, -side * 2.45, 8.13), tip(0, -side * 3.65, 8.23), 0.16, 0x29373a)
    bar(tip(0, 0, 0), tip(0, 0, 1.3), 0.21, 0x213833)
  }
  function flag(x, z, a, b) {
    bar([x, 0, z], [x, 5.4, z], 0.05, 0xd7d2c6)
    const pt = (i, j) => [
      x + a * i * 0.32 + b * sin(i * 1.5) * 0.14,
      5.35 - j * 0.46 - i * 0.036 + sin(i * 1.4) * 0.06,
      z + b * i * 0.32 - a * sin(i * 1.5) * 0.14,
    ]
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        quad('flat', j ? 0xffffff : 0xf5131e, pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1))
  }
  // Low roadside planters and benches along the pedestrian walk.
  function planter(X, s) {
    const [x, z, a, b] = mainAt(X, s)
    for (let i of [-1, 1]) {
      let [u, v] = along(x, z, a, b, 0, i * 0.38),
        [q, r] = along(x, z, a, b, 3, i * 0.38)
      wall(u, v, q, r, 0.01, 0.46, 0x847f73)
      wall(u, v, q, r, 0.41, 0.1, 0xb7b1a5)
      wall(u, v, q, r, 0.51, 0.26, 0x477737)
    }
    for (let d of [0, 3]) {
      let [u, v] = along(x, z, a, b, d, 0.38),
        [q, r] = along(x, z, a, b, d, -0.38)
      wall(u, v, q, r, 0.01, 0.5, 0xaaa699)
      wall(u, v, q, r, 0.51, 0.26, 0x406c33)
    }
    strip(x, z, a, b, 0, 0, 3, 0.76, 0.77, 0x6c9c35)
  }
  for (let X = -1090; X < 960; X += 4) {
    const [x, z, a, b] = mainAt(X)
    if (!close(X, 10)) {
      for (let s of [-3.5, 0, 3.5])
        if (X % 8 === -2 || X % 8 === 6) strip(x, z, a, b, 0, s, 3.7, 0.14, 0.034, 0xfff9e4)
      for (let side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const [u, v] = along(x, z, a, b, j * 1.05, side * 7.34)
          wall(u, v, u + a * 1.05, v + b * 1.05, 0, 0.24, j % 2 ? 0xf1eee6 : 0x29292a)
          strip(u, v, a, b, 0, side * 0.23, 1.055, 0.46, 0.24, j % 2 ? 0xf1eee6 : 0x29292a)
        }
        if ((X + 1090) % 16 === 4) planter(X, side * 8.02)
        if ((X + 1090) % 16 === 0) flag(...along(x, z, a, b, 0, side * 8.05), a, b)
        if ((X + 1090) % 32 === 8) pole(...along(x, z, a, b, 0, side * 7.8), a, b, side)
        if ((X + 1090) % 12 === 4 && Math.abs(X - 177) > 9)
          tree(...along(x, z, a, b, rnd() * 3, side * (side < 0 ? 8.9 : 10)), 9 + rnd() * 6)
      }
    }
  }
  for (const { x, z, a, b, l } of major) {
    for (let j = 6; j < l; j += 19)
      for (let s of [-1, 1]) {
        let [u, v] = along(x, z, a, b, j, s * (6 + rnd() * 2))
        if (Math.abs(v - 0.306 * u + 43) > 25) tree(u, v, 6 + rnd() * 5)
      }
  }
  for (let i = 0; i < 1800; i++) {
    let x = rnd() * 2190 - 1050,
      z = rnd() * 1590 - 850
    if (Math.abs(z - 0.306 * x + 43) > 34 && nearest(x, z, roads).dist > 6) tree(x, z, 6 + rnd() * 7)
  }
  for (let X = -1080; X < 920; X += 38) {
    const [x, z, a, b] = mainAt(X, 12)
    if (!close(X, 8)) {
      bar([x, 0, z], [x, 10, z], 0.17, 0x534b45)
      bar([x - b * 1.3, 9.8, z + a * 1.3], [x + b * 1.3, 9.8, z - a * 1.3], 0.1, 0x3c3330)
    }
    for (let s of [-1, 0, 1, 1.45])
      for (let i = 0; i < 6; i++) {
        let pt = (j) => [
          x + (38 * j) / 6 - b * s,
          9.88 - sin((j * PI) / 6) * 0.91 - (s > 1 ? 1.6 : 0),
          z + (((38 * b) / a) * j) / 6 + a * s,
        ]
        bar(pt(i), pt(i + 1), 0.029, 0x221d21)
      }
  }
  for (const X of junctions) {
    const [x, z, a, b] = mainAt(X),
      pt = (d, s, y) => [x + a * d - b * s, y, z + b * d + a * s]
    for (let s = -6.25; s <= 6.5; s += 0.96) strip(x, z, a, b, -10, s, 3, 0.51, 0.054, 0xeee9d9)
    strip(x, z, a, b, -11, 0, 0.27, 13, 0.054, 0xfdf9ea)
    for (let s of [-7.6, 7.6]) {
      bar(pt(-6, s, 0), pt(-6, s, 5.1), 0.11, 0x424440)
      bar(pt(-6, s, 3.5), pt(-6, s, 5), 0.41, 0x161d1c)
      for (let j of [0, 1, 2])
        bar(
          pt(-6.3, s, 3.78 + j * 0.46),
          pt(-6.4, s, 3.78 + j * 0.46),
          0.195,
          [0x28ff75, 0x6c5421, 0x6e2619][j],
        )
    }
  }
  function guide(X, left, forward) {
    const [x, z, a, b] = mainAt(X),
      pt = (s, y) => [x - b * s, y, z + a * s]
    bar(pt(-7.8, 0), pt(-7.8, 8.2), 0.17, 0x556263)
    bar(pt(-7.8, 6.8), pt(2.45, 6.8), 0.15, 0x556263)
    bar(pt(-7.8, 4.7), pt(-4, 6.8), 0.1, 0x556263)
    const m = mat(
      'guide' + X,
      texture(1024, 344, (c) => {
        c.fillStyle = '#00764f'
        c.fillRect(0, 0, 1024, 344)
        c.strokeStyle = '#f9ffff'
        c.lineWidth = 9
        c.strokeRect(10, 10, 1004, 324)
        c.fillStyle = '#fff'
        c.font = 'bold 90px Arial'
        c.fillText(left, 178, 137, 795)
        c.fillText(forward, 178, 279, 795)
        for (const [y, r] of [
          [102, -PI / 2],
          [245, 0],
        ]) {
          c.save()
          c.translate(100, y)
          c.rotate(r)
          c.lineWidth = 15
          c.beginPath()
          c.moveTo(0, 49)
          c.lineTo(0, -42)
          c.moveTo(-41, -4)
          c.lineTo(0, -45)
          c.lineTo(41, -4)
          c.stroke()
          c.restore()
        }
      }),
    )
    const face = (s, h) => [x - b * s - a * 0.28, h, z + a * s - b * 0.28]
    quad(m, 0xffffff, face(-5.10, 5.52), face(2.15, 5.52), face(2.15, 7.95), face(-5.10, 7.95))
  }
  guide(169, 'Mangkunegaran', 'Gladag')
  guide(-349, 'Gajah Mada', 'Gladag')
  guide(-705, 'Dr. Soepomo', 'Ngarsopuro')
  let chunks = []
  for (const [key, cell] of cells) {
    let [x, z] = key.split(',').map(Number),
      group = new T.Group()
    for (const [m, g] of Object.entries(cell)) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(g.pos, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.uv, 2))
      geo.setAttribute('color', new T.Float32BufferAttribute(g.color, 3))
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, mats[m])
      mesh.castShadow = m !== 'asphalt'
      mesh.receiveShadow = m !== 'trees'
      group.add(mesh)
    }
    scene.add(group)
    chunks.push({ x: x * 130 + 65, z: z * 130 + 65, group })
  }
  cells.clear()
  function blocked(x, z, r) {
    for (const c of colliders) {
      if (x < c.x - r || x > c.u + r || z < c.z - r || z > c.v + r) continue
      let inside = false,
        p = c.p
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        let [a, b] = p[i],
          [u, v] = p[j]
        if (b > z != v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
        let dx = u - a,
          dz = v - b,
          t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1), 0, 1)
        if ((a + t * dx - x) ** 2 + (b + t * dz - z) ** 2 < r * r) return true
      }
      if (inside) return true
    }
    return false
  }
  return {
    roads,
    mainAt,
    blocked,
    show(x, z) {
      for (let c of chunks) c.group.visible = (c.x - x) ** 2 + (c.z - z) ** 2 < 345 ** 2
    },
  }
}
