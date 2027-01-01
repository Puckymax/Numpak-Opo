// Keyed by rounded first vertex and facade edge in the bundled Solo footprints.
// Named POIs without their own polygon are assigned to the closest shop bay.
// The last two colours are the fascia and lettering, not brand artwork.
const places = {
  '-1083,-399': [3, 'OJK', 'SURAKARTA', '80232b', 'fffefd'],
  '-1001,-377': [0, 'BSI', 'BANK SYARIAH INDONESIA', '006e70', 'fff5d0'],
  '-971,-374': [5, 'MNC Bank', 'SOLO', '163751', 'ffffff'],
  '-608,-428': [10, 'PENGADILAN NEGERI', 'SURAKARTA', '285140', 'ffcf78', 'civic'],
  '-495,-227': [0, 'Gramedia', 'SLAMET RIYADI  •  SOLO', '193e6b', 'ffffff', 'books'],
  '-450,-213': [0, 'Bank BTN', 'SURAKARTA', '164c87', 'ffdf70'],
  '-339,-134': [3, 'SAMI LUWES', 'SWALAYAN', 'ae2622', 'fff2b0', 'market'],
  '931,349': [1, 'BCA', 'SOLO', '0d5196', 'ffffff'],
  '827,190': [7, 'mandiri', 'BANK MANDIRI', '163d65', 'ffffff'],
  '32,-50': [0, 'CIMB NIAGA', 'SLAMET RIYADI', 'aa1222', 'ffffff'],
  '-603,-160': [13, 'MUSEUM RADYA PUSTAKA', 'SURAKARTA', '202427', 'ffc954', 'museum'],
  '279,77': [0, 'RUKUN MAKMUR', 'TOKO SEPEDA', 'a52019', 'fff6e4', 'market'],
  '-487,-156': [0, 'GraPARI', 'SOLO', 'cf1e2c', 'ffffff'],
  '-410,-143': [0, 'Danar Hadi', 'MUSEUM BATIK', '592920', 'ffd582', 'batik'],
  '322,4': [1, 'McDonald’s', 'SLAMET RIYADI', '312e2b', 'ffffff', 'cafe'],
  '282,22': [2, 'SEKUTU', 'K O P I', '303632', 'fff8dc', 'cafe'],
  '415,53': [2, 'Bobopod', 'SLAMET RIYADI', '214e57', 'ffffff'],
  '367,32': [2, 'FRONT ONE', 'CABIN HOTEL', '292a2b', 'e8a869'],
  '431,107': [0, 'Masdon Library', 'SLARI  •  KOPI', '554231', 'f8e6c9', 'cafe'],
  '-333,-159': [0, 'SUKADANA', 'BANK', '114b83', 'ffc94d'],
  '28,3': [0, 'HONDA', 'SHOWROOM   •   SERVIS', 'e9e8e4', 'b4101a'],
  '139,-49': [2, 'Kayu Manis', 'COFFEE   &   STEAK', '483020', 'ffe3ab', 'cafe'],
  '195,-32': [10, 'TENTREM', 'S O L O', 'f0e5ca', 'ad3028', 'cafe'],
  '163,49': [8, 'LAWSON', 'STATION', '0877b9', 'ffffff', 'market'],
  '930,165': [2, 'SOLO HERITAGE', 'H O T E L', '353a40', 'e6bc7a', 'civic'],
  '603,99': [2, 'ZOLLOW', 'VAPE STORE', '1e2021', 'ffffff'],
}
export function frontage(p) {
  return places[p[0].map(Math.round).join(',')]
}
export function corridor({ mat, texture, quad, bar, mainAt, tri }) {
  const cream = 0xeee5d0,
    iron = 0x282e2c,
    white = 0xffffff,
    stone = 0xaa9980
  const sign = ([, name, sub, bg, fg, type]) =>
    mat(
      'name-' + name,
      texture(1024, 208, (c) => {
        c.fillStyle = '#' + bg
        c.fillRect(0, 0, 1024, 208)
        c.fillStyle = c.strokeStyle = '#' + fg
        c.textAlign = 'center'
        c.lineWidth = 3
        c.strokeRect(10, 10, 1004, 188)
        c.shadowColor = '#0006'
        c.shadowBlur = 4
        c.shadowOffsetY = 4
        c.font =
          (type === 'batik' ? 'italic ' : '') +
          'bold 112px ' +
          (type === 'batik' || type === 'museum' || type === 'cafe' ? 'Georgia' : 'Arial')
        c.fillText(name, 512, 120, 955)
        c.font = 'bold 40px Arial'
        c.fillText(sub, 512, 173, 896)
      }),
    )
  // Glazing, display shelves and reflected light behind the actual window frames.
  for (const kind of ['market', 'books', 'cafe', 'office', 'wood']) {
    mat(
      'pane-' + kind,
      texture(
        512,
        384,
        (c) => {
          const rect = (col, ...p) => {
            c.fillStyle = col
            c.fillRect(...p)
          }
          const wood = kind === 'wood',
            stocked = ['market', 'books'].includes(kind)
          rect(wood ? '#49291c' : '#192126', 0, 0, 512, 384)
          for (let i = 0; i < 6; i++) {
            let x = i * 92
            rect(wood ? '#2d1d16' : '#424240', x, 44, 7, 340)
            if (stocked)
              for (let j = 0; j < 5; j++) {
                for (let k = 0; k < 11; k++) {
                  const h = 14 + ((i * 71 + k * 63 + j * 25) % 19)
                  rect(
                    ['#c59851', '#80563d', '#eeece5', '#5f948d', '#b9432d', '#b4c56c'][
                      (k * 5 + i * j + j * j + k * k) % 6
                    ],
                    x + k * 8,
                    119 + j * 44 - h,
                    7,
                    h,
                  )
                }
                rect('#af9e85', x, 119 + j * 44, 89, 4)
              }
          }
          if (!wood)
            for (let i = 0; i < 3; i++) {
              let x = 79 + 171 * i
              rect('#211b17', x, 0, 3, 85)
              c.shadowColor = '#ffc55a'
              c.shadowBlur = 24
              rect('#ffe3a6', x - (stocked ? 53 : 15), 84, stocked ? 106 : 30, 7)
              c.shadowBlur = 0
              if (!stocked) {
                rect('#211f1b', x - 53, 280, 106, 9)
                rect('#161717', x - 5, 284, 9, 93)
                rect('#292721', x + 54, 248, 31, 95)
              }
            }
          const g = c.createLinearGradient(0, 0, 0, 384)
          g.addColorStop(0, '#111b22b0')
          g.addColorStop(0.36, wood ? '#27333766' : '#66808860')
          g.addColorStop(0.77, '#30373630')
          g.addColorStop(1, '#191b1a9c')
          rect(g, 0, 0, 512, 384)
          for (let x = 0; x <= 512; x += 128) rect(wood ? '#653824' : '#202524', x, 0, 9, 384)
          for (let y = 0; y < 384; y += wood ? 73 : 313) rect(wood ? '#5d3420' : '#242828', 0, y, 512, 9)
          rect('#d7cab0', 245, 202, 4, 69)
          rect('#d7cab0', 274, 202, 4, 69)
        },
        true,
      ),
    )
  }
  function frame(pt) {
    const face = (x, u, y, v, z, c, m = 'flat', w = 1, h = 1) =>
      quad(m, c, pt(x, y, z), pt(u, y, z), pt(u, v, z), pt(x, v, z), w, h)
    const line = (p, q, r, c) => bar(pt(...p), pt(...q), r, c)
    const slab = (x, u, y, z, d, c, drop = 0) =>
      quad('flat', c, pt(x, y, z), pt(u, y, z), pt(u, y - drop, d), pt(x, y - drop, d))
    const block = (x, u, y, v, z, d, c) => {
      face(x, u, y, v, d, c)
      for (const i of [x, u]) quad('flat', c, pt(i, y, z), pt(i, y, d), pt(i, v, d), pt(i, v, z))
      for (const j of [y, v]) slab(x, u, j, z, d, c)
    }
    return { face, line, slab, block }
  }
  function streetPoint(X, S) {
    const [x, z, a, b] = mainAt(X, S)
    const f = -Math.sign(S)
    return (d, y, n = 0) => [x + f * (d * a - b * n), y, z + f * (d * b + a * n)]
  }
  function draw(place, pt, w, h) {
    const [, name, , , , kind] = place
    const { face, line, slab, block } = frame(pt)
    const museum = kind === 'museum',
      historic = museum || kind === 'batik' || kind === 'civic'
    const cafe = kind === 'cafe',
      accent = parseInt(place[3], 16)
    const mid = w / 2,
      base = Math.min(h * 0.73, historic ? 3.8 : 3.13)
    const count = Math.max(1, Math.round(w / 4))
    face(0, w, 0, h, 0, historic ? cream : cafe ? 0xf1e5d5 : 0xe6e8ea)
    slab(0, w, 0.079, 0, 3.3, 0xaba599)
    if (museum) {
      for (const [a, b] of [
        [-6, 0],
        [w, w + 6],
      ]) {
        face(a, b, 0, 3.86, -3.3, cream)
        for (let i = 0; i < 3; i++) block(a + i * 2, a + i * 2 + 0.3, 0, 3.9, -0.3, 0, cream)
        quad('roof', 0xaa502c, pt(a, 3.88, 0.55), pt(b, 3.88, 0.55), pt(b, 6, -3.4), pt(a, 6, -3.4), 3, 3)
      }
    }
    for (let j = 0; j < count; j++) {
      const start = (j * w) / count,
        end = ((j + 1) * w) / count
      face(
        start + 0.2,
        end - 0.2,
        0.19,
        base - 0.2,
        0.027,
        white,
        'pane-' + (historic ? 'wood' : kind || 'office'),
      )
      if (!historic) {
        const middle = (start + end) / 2,
          frameColor = cafe ? 0x553522 : iron
        block(start + 0.1, start + 0.19, 0, base, 0, 0.21, frameColor)
        face(start + 0.2, end - 0.2, 0.19, base - 0.2, 0.122, white, 'shopGlass')
        for (const x of [start + 0.22, middle, end - 0.22])
          line([x, 0.16, 0.141], [x, base - 0.18, 0.141], 0.046, frameColor)
        for (const y of [0.18, base - 0.64])
          line([start + 0.18, y, 0.139], [end - 0.18, y, 0.139], 0.056, frameColor)
        if (j === Math.floor(count / 2)) {
          for (const side of [-1, 1]) {
            const x = middle + side * 0.114
            line([x, 0.86, 0.206], [x, 1.34, 0.206], 0.022, 0xcdaf70)
          }
        } else if (cafe && end - start > 2.4) {
          // A narrow wooden bar and two stools beneath the awning.
          block(start + 0.44, end - 0.44, 0.98, 1.061, 0.18, 0.69, 0x905531)
          for (const side of [-1, 1]) {
            const x = middle + 0.581 * side
            line([x, 0.08, 0.935], [x, 0.681, 0.935], 0.048, iron)
            block(x - 0.172, x + 0.172, 0.68, 0.758, 0.75, 1.12, 0x734222)
            line([x, 0.085, 0.935], [x, 0.128, 0.935], 0.241, iron)
          }
        }
        line([middle, base - 0.18, 0.96], [middle, base - 0.398, 0.96], 0.012, iron)
        block(middle - 0.332, middle + 0.332, base - 0.468, base - 0.392, 0.9, 1.026, 0xffe8ae)
      }
      if (h > base + 2 && !historic) {
        face(
          start + 0.28,
          end - 0.28,
          base + 1,
          h - 0.47,
          0.02,
          cafe ? 0xf0dfc0 : 0xdbe0e5,
          cafe ? 'b2' : 'b3',
          1,
          Math.max(1, Math.round((h - base - 1.2) / 3.4)),
        )
        block(start, start + 0.21, base, h, 0.02, 0.31, cream)
      }
    }
    const deep = historic ? 2.7 : 1.8
    block(-0.06, w + 0.06, base - 0.18, base + 0.04, 0, deep, historic ? cream : iron)
    block(-0.1, w + 0.1, h - 0.18, h + 0.09, 0, 0.34, historic ? cream : accent)
    if (historic) {
      for (let i = 0; i <= count; i++) {
        const x = 0.34 + ((w - 0.68) * i) / count
        block(x - 0.16, x + 0.16, 0, base - 0.17, 2.17, 2.49, white)
        for (const y of [0.09, 0.36, base - 0.41])
          block(x - 0.23, x + 0.23, y, y + 0.175, 2.1, 2.56, cream)
      }
      for (let k = 0; k < 3; k++) block(0.1, w - 0.1, 0.01, 0.08 + k * 0.076, 0, 3.5 - 0.38 * k, 0xd5cfc2)
      const roofY = base + 0.73
      for (let i of [-1, 1]) {
        quad(
          'roof',
          0x96432a,
          pt(mid + i * (mid + 0.45), roofY, 3.17),
          pt(mid, roofY, 3.17),
          pt(mid, roofY + 2.1, -0.5),
          pt(mid + i * (mid - 1.3), roofY + 2.1, -0.5),
          5,
          3,
        )
      }
      block(-0.28, w + 0.28, base, roofY, 0, 2.94, cream)
      if (museum) {
        tri('flat', cream, pt(0, roofY, 3), pt(w, roofY, 3), pt(mid, roofY + 2.35, 3))
        for (const d of [0, w]) line([d, roofY, 3], [mid, roofY + 2.35, 3], 0.18, iron)
      }
    } else {
      for (let i = 0; i <= count; i++) {
        const x = 0.12 + ((w - 0.24) * i) / count
        line([x, base - 1, 0.16], [x, base - 0.14, 1.63], 0.035, iron)
        if (cafe || kind === 'market') line([x, 0, 1.61], [x, base, 1.61], 0.06, iron)
      }
      if (name === 'LAWSON' || kind === 'market') {
        for (let j = 0; j < 3; j++)
          face(
            0,
            w,
            base - 0.29 + j * 0.135,
            base - 0.155 + j * 0.135,
            deep + 0.01,
            j === 1 ? white : accent,
          )
      }
      if (cafe) {
        const n = Math.round(w / 0.44)
        for (let j = 0; j < n; j++) {
          const a = (w * j) / n,
            b = (w * (j + 1)) / n,
            col = j % 2 ? cream : accent
          slab(a, b, base + 0.09, 1, 2.27, col, 0.52)
          face(a, b, base - 0.59, base - 0.43, 2.27, col)
        }
      }
    }
    const sw = Math.min(w * 0.96, historic ? 6.75 : Math.min(14, w * 0.86)),
      sh = Math.min(2.27, sw * 0.215)
    const y = historic ? base - 0.43 : base + 0.065,
      z = historic ? 3.21 : 1.27
    block(mid - sw / 2, mid + sw / 2, y, y + sh, 0, z, accent)
    const m = sign(place)
    face(mid - sw / 2, mid + sw / 2, y, y + sh, z + 0.014, white, m)
    if (!historic) {
      // projecting two-sided sign for drivers looking along the road
      const x = 0.56,
        Y = base + 1
      line([x, Y, 0.02], [x, Y, 3.57], 0.052, iron)
      for (let side of [1, -1]) {
        const p = (s, y) => pt(x + side * 0.046, y, 2.46 + side * s * 1.25)
        quad(m, white, p(1, Y - 0.72), p(-1, Y - 0.72), p(-1, Y - 0.06), p(1, Y - 0.06))
      }
    }
    if (kind === 'batik') {
      for (const d of [mid - 2.83, mid + 2.83]) {
        line([d, 0, 3.25], [d, 4.65, 3.25], 0.077, iron)
        for (const s of [-1, 1]) {
          line([d, 4.6, 3.25], [d + s * 0.41, 4.46, 3.25], 0.043, iron)
          line([d + s * 0.4, 4.45, 3.25], [d + s * 0.4, 4.2, 3.25], 0.031, iron)
          line([d + s * 0.4, 4.2, 3.25], [d + s * 0.4, 3.94, 3.25], 0.13, 0xffdf98)
        }
      }
    }
  }
  // Sriwedari's two red wicket gates and carved, raised centre arch.
  const pt = streetPoint(-729, 14),
    { line, face, block } = frame(pt)
  const red = 0x9d1e1c
  for (const s of [-1, 1]) {
    const x = 6.2 * s
    block(x - 2.85, x + 2.85, 3.18, 6.56, -1, 0, stone)
    for (const y of [3.15, 4.76, 5.2, 6.53]) block(x - 2.91, x + 2.91, y, y + 0.16, -1, 0.17, cream)
    for (let j = -4; j <= 4; j++) {
      const d = x + j * 0.588
      face(d - 0.19, d + 0.19, 5.61, 5.99, 0.012, cream)
      face(d - 0.115, d + 0.115, 5.69, 5.91, 0.024, stone)
      line([d, 5.8, 0.035], [d, 5.8, 0.105], 0.09, cream)
    }
    for (let t of [-1, 1]) {
      const d = x + t * 2.26
      block(d - 0.56, d + 0.56, 0, 3.26, -1, 0.07, stone)
      for (let y of [0.23, 1, 2.83]) block(d - 0.73, d + 0.73, y, y + 0.2, -1, 0.24, cream)
    }
    face(x - 1.68, x + 1.68, 0, 1.43, -0.37, red)
    for (let j = -9; j <= 9; j++)
      line([x + j * 0.178, 1.35, -0.37], [x + j * 0.178, 3.16, -0.37], 0.037, red)
    for (let j = 0; j < 15; j++) {
      const a = (Math.PI * j) / 14
      line([x, 3.35, 0.045], [x + 1.4 * Math.cos(a), 3.35 + 1.18 * Math.sin(a), 0.045], 0.037, cream)
    }
  }
  const arc = (t, r, z) => pt(-r * Math.cos(t), 3.23 + r * Math.sin(t), z)
  const text = 'TAMAN SRIWEDARI'
  const m = mat(
    'gate',
    texture(2048, 256, (c) => {
      c.fillStyle = '#302925'
      c.fillRect(0, 0, 2048, 256)
      c.font = 'bold 174px Georgia'
      c.textAlign = 'center'
      c.fillStyle = '#ffe4c3'
      c.fillText(text, 1024, 192, 1730)
    }),
  )
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 48,
      b = ((j + 1) * Math.PI) / 48
    const p = arc(a, 3.38, 0.11),
      q = arc(b, 3.38, 0.11),
      u = arc(b, 4.16, 0.11),
      v = arc(a, 4.16, 0.11)
    tri(m, white, p, q, u, [j / 48, 0, (j + 1) / 48, 0, (j + 1) / 48, 1])
    tri(m, white, u, v, p, [(j + 1) / 48, 1, j / 48, 1, j / 48, 0])
    quad('flat', iron, p, q, arc(b, 3.38, -1), arc(a, 3.38, -1))
    const top = (t) => pt(-4.22 * Math.cos(t), 6.7 + 1.99 * Math.sin(t) ** 4, 0)
    quad('flat', 0x7d7669, arc(a, 4.12, 0), arc(b, 4.12, 0), top(b), top(a))
    bar(top(a), top(b), 0.159, iron)
    bar(arc(a, 4.18, 0.14), arc(b, 4.18, 0.14), 0.094, cream)
    if (j > 5 && j < 42) bar(arc(a, 4.3, 0.14), arc(b, j % 2 ? 4.73 : 4.45, 0.14), 0.084, cream)
    bar(arc(a, 2.88, -0.87), arc(b, 2.88, -0.87), 0.058, red)
  }
  for (const s of [-1, 1]) line([s * 2.88, 0, -0.87], [s * 2.88, 3.25, -0.87], 0.068, red)
  line([0, 7.32, 0.19], [0, 8.43, 0.19], 0.61, 0x942d24)
  for (const x of [-0.21, 0.21]) line([x, 7.98, 0.53], [x, 7.98, 0.71], 0.105, cream)
  const radya = frame(streetPoint(-595, 15.2))
  radya.block(-4, 4, 0.08, 0.37, -0.9, 0.35, iron)
  radya.block(-3.8, 3.8, 0.36, 2.25, -0.6, 0.29, iron)
  radya.face(
    -3.7,
    3.7,
    0.56,
    2.12,
    0.305,
    white,
    sign([0, 'MUSEUM RADYA PUSTAKA', 'SURAKARTA', '18191c', 'ffbb55', 'museum']),
  )
  for (let s of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const x = s * (8 + i * 2)
      radya.block(x - 1, x + 1, 0, 0.66, -0.34, 0, stone)
      radya.block(x - 0.13, x + 0.13, 0, 1.43, -0.4, 0.14, cream)
      radya.line([x - 1, 1.18, 0], [x + 1, 1.18, 0], 0.053, iron)
    }
  return draw
}
