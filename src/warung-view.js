import { menu, warungSite } from './warung.mjs'

// Use the street batches. Structural parts cast shadows, small fittings use
// the short-range trim batch. Coordinates here are metres from the doorway.
export function buildWarung(mainAt, { quad, tri, bar, mat, texture, lamp, furniture }) {
  const site = warungSite(mainAt)
  const p = (u, y, d) => [site.x + site.a * u + site.b * d, y, site.z + site.b * u - site.a * d]
  const solid = (u, d, w, l, h, bottom = 0) =>
    furniture.rectangle(...site.at(u, d), site.a, site.b, w / 2, l / 2, h, bottom)
  const cream = 0xffe6ba,
    wood = 0x763e25,
    dark = 0x41241d,
    jade = 0x19554b,
    gold = 0xedb75d,
    oak = 0xb46b39
  const sides = [-1, 1]
  function front(x, y, d, w, h, c, m = 'fine', repeat = 1) {
    quad(m, c, p(x - w / 2, y, d), p(x + w / 2, y, d), p(x + w / 2, y + h, d), p(x - w / 2, y + h, d), repeat)
  }
  function top(x, y, d, w, l, c, m = 'fine') {
    quad(
      m,
      c,
      p(x - w / 2, y, d - l / 2),
      p(x + w / 2, y, d - l / 2),
      p(x + w / 2, y, d + l / 2),
      p(x - w / 2, y, d + l / 2),
    )
  }
  function box(x, y, d, w, h, l, c, m = 'fine') {
    const a = x - w / 2,
      b = x + w / 2,
      f = d - l / 2,
      r = d + l / 2
    front(x, y, f, w, h, c, m)
    front(x, y + h, r, w, -h, c, m)
    top(x, y + h, d, w, l, c, m)
    top(x, y, d, w, -l, c, m)
    for (const [u, s, t] of [
      [a, r, f],
      [b, f, r],
    ])
      quad(m, c, p(u, y, s), p(u, y, t), p(u, y + h, t), p(u, y + h, s))
  }
  function panel(key, w, h, draw) {
    mat(
      key,
      texture(w, h, (ctx) => {
        ctx.fillStyle = '#103f37'
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = '#f6c271'
        ctx.lineWidth = 4
        ctx.strokeRect(9, 9, w - 18, h - 18)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffedbd'
        draw(ctx)
      }),
    )
  }
  panel('name-sari', 1024, 224, (c) => {
    c.font = 'bold 117px serif'
    c.fillText('WARUNG SARI', 512, 128, 940)
    c.font = 'bold 42px sans-serif'
    c.fillStyle = '#ffd48c'
    c.fillText('◆   NASI LIWET    •    TIMLO SOLO   ◆', 512, 191)
  })
  panel('name-liwet', 640, 400, (c) => {
    c.font = 'italic bold 67px serif'
    c.fillText('Menu Solo', 320, 83)
    c.fillStyle = '#ffce84'
    c.fillRect(46, 105, 548, 3)
    c.font = 'bold 42px sans-serif'
    for (const [i, item] of menu.entries()) {
      c.textAlign = 'left'
      c.fillText(item.name, 48, 172 + i * 62)
      c.textAlign = 'right'
      c.fillText(item.price.toLocaleString('id-ID'), 592, 172 + i * 62)
    }
  })
  // Terracotta roof, open veranda, teak window frames and transoms.
  box(0, 0, 8.35, 9.6, 3.88, 0.16, cream, 'plaster')
  solid(0, 8.35, 9.6, 0.16, 3.88)
  solid(0, 3.85, 10.3, 10.3, 5.7, 3.8)
  box(0, 2.82, 0, 9.6, 1.04, 0.18, wood, 'flat')
  solid(0, 0, 9.6, 0.18, 3.88, 2.82)
  box(0, 3.8, 3.8, 10.3, 0.13, 10.3, 0xc59159, 'flat')
  for (const s of sides) {
    const d = 3.8 + s * 5.2
    quad('roof', 0xb45230, p(-5.2, 3.93, d), p(5.2, 3.93, d), p(5.2, 5.64, 3.8), p(-5.2, 5.64, 3.8), 7, 3)
    const x = 4.73 * s
    tri('plaster', cream, p(x, 3.9, -1.32), p(x, 3.9, 8.92), p(x, 5.66, 3.8))
    box(x, 0, 4.17, 0.16, 3.84, 8.34, cream, 'plaster')
    solid(x, 4.17, 0.16, 8.34, 3.85)
    box(x - 0.1 * s, 0, 4.17, 0.08, 1, 8.34, jade)
    box(x - 0.13 * s, 1, 4.17, 0.09, 0.09, 8.34, wood)
    for (let i = 0; i < 8; i++) box(x - 0.16 * s, 0, i * 1.12, 0.1, 3.81, 0.09, wood)
    const u = 3.22 * s
    box(u, 0, 0, 3.16, 0.91, 0.22, jade, 'flat')
    solid(u, 0, 3.16, 0.22, 2.82)
    box(u, 0.88, 0, 3.22, 0.1, 0.42, oak)
    for (const off of [1.65, 2.47, 3.23, 3.99, 4.73]) {
      box(off * s, 0, 0, 0.13, 3.55, 0.29, dark, 'flat')
      box(off * s, 0.1, -0.16, 0.05, 0.67, 0.04, gold)
    }
    for (const h of [1.98, 2.38]) box(u, h, 0, 3.15, 0.07, 0.19, wood)
    front(u, 2.45, -0.08, 3.05, 0.37, 0xffffff, 'ukir', 2)
    // Folded doors against the sides of the passage.
    box(1.65 * s, 0, 0.65, 0.12, 2.8, 1.38, wood, 'flat')
    solid(1.65 * s, 0.65, 0.14, 1.38, 2.8)
    for (const h of [0.14, 1.31]) box(1.58 * s, h, 0.65, 0.055, h < 1 ? 1 : 1.33, 1.13, oak)
    box(1.51 * s, 0.95, 1.1, 0.13, 0.32, 0.04, gold)
    box(x, 0, -1.12, 0.18, 3.8, 0.18, dark, 'flat')
    solid(x, -1.12, 0.18, 0.18, 3.8)
    // Clay pots and broad leaves.
    const pot = 2.06 * s
    box(pot, 0, -0.59, 0.5, 0.52, 0.5, 0xb05030)
    box(pot, 0.46, -0.59, 0.57, 0.09, 0.57, 0xe28b54)
    solid(pot, -0.59, 0.56, 0.56, 0.94)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = 0.26 + 0.16 * Math.cos(i * 3.1)
      const leaf = (t, b, h) =>
        p(pot + Math.cos(a) * t - Math.sin(a) * b, h, -0.59 + Math.sin(a) * t + Math.cos(a) * b)
      quad(
        'fine',
        [0x316334, 0x629538, 0x508338][i % 3],
        leaf(0, 0, 0.53),
        leaf(0.18, -0.085, 0.86),
        leaf(r, 0, 1.62 - r * 1.55),
        leaf(0.18, 0.085, 0.86),
      )
    }
  }
  box(0, 5.57, 3.8, 10.53, 0.16, 0.21, 0x98391f, 'flat')
  box(0, 3.61, -1.3, 10.4, 0.32, 0.15, dark, 'flat')
  front(0, 3.62, -1.39, 10.35, 0.28, 0xffffff, 'ukir', 9)
  box(0, 2.74, -1.41, 5.08, 1.16, 0.14, oak, 'flat')
  front(0, 2.78, -1.49, 5, 1.08, 0xffffff, 'name-sari')
  solid(0, -1.41, 5.08, 0.14, 3.9, 2.74)
  for (let i = 0; i < 7; i++) box(0, 3.59, i * 1.49 - 1, 9.55, 0.22, 0.15, dark)
  // Ceramic floor with a border and dark diamond insets.
  top(0, 0.025, 3.6, 9.7, 9.6, 0x877460, 'flat')
  for (let a = -8; a < 8; a++)
    for (let i = -2; i < 14; i++) {
      const x = (a + 0.5) * 0.6,
        d = (i + 0.5) * 0.6
      top(x, 0.03, d, 0.588, 0.588, [2, -3].includes(a) ? 0x467469 : (i + a) % 2 ? 0xe5c79a : 0xf8dfba)
      if (i >= 0)
        quad(
          'fine',
          0x654638,
          p(x - 0.07, 0.032, d),
          p(x, 0.032, d - 0.07),
          p(x + 0.07, 0.032, d),
          p(x, 0.032, d + 0.07),
        )
    }
  // Wood buffet, two glass display cases with enamel platters and food.
  box(0, 0, 6.15, 5, 0.93, 0.86, jade, 'flat')
  box(0, 0.91, 6.15, 5.14, 0.1, 1, oak, 'flat')
  solid(0, 6.15, 5.14, 1, 1.01)
  for (let i = -4; i <= 4; i++) box(i * 0.59, 0.07, 5.69, 0.065, 0.85, 0.07, wood)
  front(0, 0.19, 5.7, 4.81, 0.55, 0xffffff, 'ukir', 4)
  box(0, 1.87, 8.18, 3.44, 1.81, 0.09, dark)
  front(0, 1.92, 8.12, 3.34, 1.71, 0xffffff, 'name-liwet')
  // Grilles in the rear wall flank the chalkboard.
  for (const s of sides) {
    const x = s * 3.17
    box(x, 1.4, 8.19, 1.94, 1.83, 0.12, wood)
    front(x, 1.48, 8.12, 1.76, 1.65, 0xffffff, 'ukir')
    for (let j = 0; j < 7; j++) box(x, 1.52 + 0.18 * j, 8.065, 1.78, 0.09, 0.12, oak)
    box(x, 1.34, 8.08, 2.12, 0.1, 0.49, dark)
  }
  function dish(x, y, d, i) {
    const color = [0xfdf0c3, 0xe79123, 0x598333, 0xca4924][i % 4]
    for (let j = 0; j < 10; j++) {
      const ring = (k, r, h) =>
        p(x + r * Math.cos((k * Math.PI) / 5), y + h, d + r * Math.sin((k * Math.PI) / 5))
      quad(
        'fine',
        cream,
        ring(j, 0.124, 0),
        ring(j, 0.18, 0.052),
        ring(j + 1, 0.18, 0.052),
        ring(j + 1, 0.124, 0),
      )
      const grain = j % 3 === 0 ? [0xfffcdd, 0xfeb73a, 0x8eb744, 0xe46237][i % 4] : color
      const peak = (k) => ring(k, 0.086 + 0.016 * Math.sin(k * 5 + i), 0.12 + 0.02 * Math.cos(k * 3))
      quad('fine', grain, ring(j, 0.169, 0.052), ring(j + 1, 0.169, 0.052), peak(j + 1), peak(j))
      tri('fine', grain, peak(j), peak(j + 1), p(x, y + 0.148, d))
      if (j % 3 === 1)
        tri(
          'fine',
          i % 4 === 2 ? 0xff5026 : 0x568022,
          ring(j, 0.135, 0.091),
          ring(j + 1, 0.084, 0.144),
          p(x, y + 0.16, d),
        )
    }
  }
  for (const s of sides) {
    const x = s * 1.65
    for (const i of sides)
      for (const j of sides) box(x + i * 0.82, 1, 6.13 + j * 0.32, 0.045, 0.87, 0.045, dark)
    for (const y of [1.38, 1.83]) box(x, y, 6.13, 1.72, 0.05, 0.71, wood)
    front(x, 1, 5.79, 1.6, 0.83, 0xffffff, 'shopGlass')
    solid(x, 6.13, 1.7, 0.7, 1.87)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) dish(x + (i - 1.5) * 0.395, 1.01 + j * 0.42, 6.04, i + j)
    for (const d of [1.95, 4.38]) {
      const u = s * 3.32
      top(u, 0.036, d, 2.35, 2.21, 0x130e09, 'shade')
      box(u, 0.74, d, 1.73, 0.1, 0.92, oak)
      solid(u, d, 1.73, 0.92, 0.84)
      for (const i of sides) for (const j of sides) box(u + i * 0.7, 0, d + j * 0.34, 0.09, 0.74, 0.09, dark)
      for (const j of sides) {
        const v = d + j * 0.76
        box(u, 0.45, v, 0.54, 0.07, 0.51, wood)
        solid(u, v, 0.54, 0.51, 1)
        for (const i of sides) {
          box(u + i * 0.21, 0, v - j * 0.19, 0.05, 0.45, 0.05, wood)
          box(u + i * 0.21, 0, v + j * 0.21, 0.05, 1.01, 0.05, wood)
        }
        box(u, 0.82, v + j * 0.21, 0.53, 0.19, 0.055, oak)
      }
      top(u, 0.844, d, 0.61, 0.914, 0xb43920)
      for (const i of sides) top(u + i * 0.26, 0.846, d, 0.026, 0.914, cream)
      dish(u, 0.85, d + 0.18, s + 1)
      for (let i = 0; i < 2; i++) {
        box(u + 0.53, 0.84, d + i * 0.13, 0.083, 0.2, 0.083, i ? 0xa52c15 : 0x392122)
        box(u + 0.53, 1.04, d + i * 0.13, 0.05, 0.05, 0.05, gold)
      }
    }
    for (const d of [1.7, 5.48]) {
      const u = s * 2.37
      bar(p(u, 3.8, d), p(u, 2.87, d), 0.015, dark, 'fine')
      for (let i = 0; i < 12; i++) {
        const ring = (k, r, h) =>
          p(u + r * Math.cos((k * Math.PI) / 6), h, d + r * Math.sin((k * Math.PI) / 6))
        quad(
          'fine',
          i % 2 ? oak : gold,
          ring(i, 0.09, 2.97),
          ring(i + 1, 0.09, 2.97),
          ring(i + 1, 0.34, 2.66),
          ring(i, 0.34, 2.66),
        )
      }
      box(u, 2.53, d, 0.16, 0.21, 0.16, 0xffedab)
      lamp(p(u, 2.57, d), 'bulb')
    }
  }
  lamp(p(0, 3, -1.58), 'shop')
  return site
}
