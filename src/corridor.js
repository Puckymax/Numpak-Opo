import { transom, showroomBay, portico } from './arcade'
import { grain } from './surfaces'
import { displayWindows } from './etalase'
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
export function corridor({ lamp, mat, texture, quad, bar, mainAt, tri, interiors }) {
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
  mat('plaster',grain(texture,true))
  mat('ukir', texture(512, 128, transom, true))
  const display = displayWindows({ mat, texture, quad, tri, interiors })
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
    const small = (x, u, y, v, z, d, c) => {
      face(x, u, y, v, d, c, 'fine')
      for (const i of [x, u]) quad('fine', c, pt(i, y, z), pt(i, y, d), pt(i, v, d), pt(i, v, z))
      quad('fine', c, pt(x, v, z), pt(u, v, z), pt(u, v, d), pt(x, v, d))
    }
    return { face, line, slab, block, small }
  }
  function streetPoint(X, S) {
    const [x, z, a, b] = mainAt(X, S)
    const f = -Math.sign(S)
    return (d, y, n = 0) => [x + f * (d * a - b * n), y, z + f * (d * b + a * n)]
  }
  function draw(place, pt, w, h) {
    const [, name, , , , kind] = place
    const tools = frame(pt)
    const { face, line, slab, block } = tools
    const museum = kind === 'museum',
      historic = museum || kind === 'batik' || kind === 'civic'
    const cafe = kind === 'cafe',
      accent = parseInt(place[3], 16)
    const mid = w / 2,
      base = Math.min(h * 0.73, historic ? 3.8 : 3.13)
    const count = Math.max(1, Math.round(w / 4))
    const retail = kind === 'batik' || kind === 'books' || cafe || (kind === 'market' && name !== 'RUKUN MAKMUR')
    const depth = retail ? Math.min(1.85, w / count * .45) : 0
    face(0, w, depth ? base - .2 : 0, h, 0, historic ? cream : cafe ? 0xf1e5d5 : 0xe6e8ea, 'plaster', w/5,h/5)
    slab(0, w, 0.079, 0, 3.3, 0xaba599)
    if (museum) {
      for (const [a, b] of [
        [-6, 0],
        [w, w + 6],
      ]) {
        face(a, b, 0, 3.86, -3.3, cream)
        for (let i = 0; i < 3; i++) block(a + i * 2, a + i * 2 + 0.3, 0, 3.9, -0.3, 0, cream)
        quad(
          'roof',
          0xaa502c,
          pt(a, 3.88, 0.55),
          pt(b, 3.88, 0.55),
          pt(b, 6, -3.4),
          pt(a, 6, -3.4),
          3,
          3,
        )
      }
    }
    for (let j = 0; j < count; j++) {
      const start = (j * w) / count,
        end = ((j + 1) * w) / count
      display(pt, name, kind, j, count, start + 0.2, end - 0.2, base - 0.2, depth)
      if (depth) {
        const finish = historic ? cream : cafe ? 0x66402a : 0x273338
        face(start, start + .2, 0, base - .2, 0, finish)
        face(end - .2, end, 0, base - .2, 0, finish)
        face(start + .2, end - .2, 0, .19, 0, finish)
        showroomBay(tools, name === 'Masdon Library' ? 'books' : kind, j, count, start + .2, end - .2, base - .2)
        lamp(pt((start + end) / 2, base - .45, -.62), 'bulb')
      }
      if (!historic) {
        const middle = (start + end) / 2,
          frameColor = cafe ? 0x553522 : iron
        block(start + 0.1, start + 0.19, 0, base, 0, 0.21, frameColor)
        for (const x of [start + 0.22, middle, end - 0.22])
          line([x, 0.16, 0.267], [x, base - 0.18, 0.267], 0.046, frameColor)
        for (const y of [0.18, base - 0.64])
          line([start + 0.18, y, 0.269], [end - 0.18, y, 0.269], 0.056, frameColor)
        if (j === Math.floor(count / 2)) {
          for (const side of [-1, 1]) {
            const x = middle + side * 0.114
            line([x, 0.86, 0.322], [x, 1.34, 0.322], 0.022, 0xcdaf70)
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
        // Leave the entrance bay open. Goods sit between the backdrop
        // and the projecting glass so they occlude the image at an angle.
        if (!depth && j !== Math.floor(count / 2) && end - start > 2.5 && base > 2.4) {
          const x = start + 0.38
          const palette = kind === 'books' ? [0x9b3727, 0xe1bc7e, 0x38585d] : [0x946237, 0xe1e6ce, accent]
          for (let level = 0; level < 2; level++) {
            const y = 0.49 + level * 0.42
            block(x, x + 0.89, y, y + 0.05, 0.046, 0.21, frameColor)
            for (let k = 0; k < 5; k++) {
              const a = x + 0.037 + k * 0.16
              block(
                a,
                a + 0.127,
                y + 0.05,
                y + 0.23 + 0.04 * ((k + j + level) % 3),
                0.073,
                0.18,
                palette[(k + level) % 3],
              )
            }
          }
        }
        line([middle, base - 0.18, 0.96], [middle, base - 0.398, 0.96], 0.012, iron)
        lamp(pt(middle, base - 0.47, 0.96), kind === 'market' ? 'market' : 'shop')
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
        if (cafe && h > base + 3.8) {
          const width = end - start
          // Deep timber sunshade, paired shutters and a perforated upper vent.
          face(start + .28, end - .28, h - .89, h - .46, .055, 0xeab981, 'ukir', 2)
          block(start + .13, end - .13, h - 1, h - .9, .025, .64, 0x65351c)
          for (const x of [start + .3, end - .3 - width*.16]) {
            block(x, x + width*.16, base + 1, h - 1, .027, .12, 0x305143)
            for (let y=base+1.12;y<h-1.07;y+=.135)
              tools.small(x+.04,x+width*.16-.04,y,y+.065,.12,.162,0x577660)
          }
        }
      }
    }
    // Narrow vertical fins and a tiled plinth give long shopfronts more depth.
    if (!historic) {
      block(0, w, 0.035, 0.19, 0, 0.285, 0x56544c)
      for (const k of [0, w - 0.18]) {
        block(k, k + 0.18, 0.19, base, 0, 0.335, accent)
        block(k, k + 0.18, 0.19, 0.53, 0.336, 0.35, iron)
      }
      if (kind === 'market') {
        const ledge = base - 0.75
        for (let k = 0; k < count; k++) {
          const x = ((k + 0.5) * w) / count
          block(x - 0.357, x + 0.357, ledge - 0.32, ledge, 0.26, 0.277, k % 2 ? accent : 0xb02e23)
          for (let l = 0; l < 3; l++)
            block(
              x - 0.266,
              x + 0.242 - l * 0.074,
              ledge - 0.092 - l * 0.069,
              ledge - 0.06 - l * 0.069,
              0.278,
              0.283,
              cream,
            )
        }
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
      for (let k = 0; k < 3; k++)
        block(0.1, w - 0.1, 0.01, 0.08 + k * 0.076, 0, 3.5 - 0.38 * k, 0xd5cfc2)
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
      portico(tools, w, base, count)
      // White stepped planters with splayed leaves flank the teak entry.
      for (const side of [-1, 1]) {
        const x = mid + side * 3.53
        block(x - 0.28, x + 0.28, 0.23, 0.68, 2.44, 2.97, white)
        block(x - 0.33, x + 0.33, 0.648, 0.76, 2.38, 3.02, cream)
        for (let j = 0; j < 13; j++) {
          const d = Math.sin(j * 2.4),
            f = Math.cos(j * 2.4)
          const y = 1.13 + 0.42 * (1 + Math.cos(j * 1.18))
          const end = [x + d * 0.39, y, 2.71 + f * 0.36]
          line([x, 0.69, 2.71], end, 0.048, 0x35491c)
          line(end, [x + d * 0.61, y - 0.18, 2.71 + f * 0.58], 0.055, j % 2 ? 0x4a6926 : 0x758c38)
        }
      }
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
  // Relief follows the curling stonework on either side of the Sriwedari face.
  for (const side of [-1, 1]) {
    for (const [x, y, r] of [
      [1.01, 7.66, 0.45],
      [1.91, 7.19, 0.34],
      [2.68, 6.76, 0.28],
    ]) {
      const curl = (t) => [
        side * (x + Math.cos(t * 9) * r * (1 - t)),
        y + Math.sin(t * 9) * r * (1 - t),
        0.137,
      ]
      for (let j = 0; j < 22; j++) line(curl(j / 22), curl((j + 1) / 22), 0.06, cream)
    }
    line([side * 0.08, 7.78, 0.62], [side * 0.35, 7.92, 0.59], 0.064, iron)
    line([side * 0.33, 7.67, 0.62], [side * 0.21, 7.57, 0.63], 0.059, white)
  }
  line([-0.26, 7.69, 0.64], [0.26, 7.69, 0.64], 0.056, iron)
  // A stepped, dark stone pedestal and bust on the museum forecourt.
  const monument = frame(streetPoint(-595, 20.1))
  for (const [w, lo, hi] of [
    [1.55, 0, 0.32],
    [1.27, 0.32, 0.67],
    [0.94, 0.67, 3.43],
    [1.12, 3.43, 3.64],
    [0.8, 3.64, 3.95],
  ])
    monument.block(-w, w, lo, hi, -w, w, 0x333737)
  monument.block(-0.58, 0.58, 1.26, 2.94, 0.95, 1, 0x6f644c)
  monument.block(-0.52, 0.52, 1.32, 2.88, 1, 1.02, iron)
  for (let i = 0; i < 8; i++)
    monument.block(-0.34, 0.34, 1.59 + i * 0.13, 1.615 + i * 0.13, 1.02, 1.04, 0x938459)
  monument.line([0, 3.9, 0], [0, 4.37, 0], 0.53, iron)
  monument.line([0, 4.37, 0], [0, 4.87, 0], 0.251, iron)
  monument.line([0, 4.83, 0], [0, 5.03, 0], 0.297, iron)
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
