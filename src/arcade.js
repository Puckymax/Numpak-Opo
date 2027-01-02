// A carved transom. Brass edges on a dark teak lattice, shared by every span.
export function transom(c, w, h) {
  c.fillStyle = '#281913'
  c.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 128) {
    for (const [lift, paint, width] of [
      [3, '#140d08', 12],
      [0, '#92542c', 9],
      [-2, '#eabe78', 2],
    ]) {
      c.strokeStyle = paint
      c.lineWidth = width
      for (const direction of [-1, 1]) {
        c.beginPath()
        c.ellipse(x + 64, 64 + lift, 61, 21, (direction * Math.PI) / 4, 0, Math.PI * 2)
        c.stroke()
      }
      c.strokeRect(x + 3, lift + 6, 122, 116)
    }
    c.fillStyle = '#ffdf8a'
    c.beginPath()
    c.arc(x + 64, 64, 8, 0, Math.PI * 2)
    c.fill()
  }
}

// Keep a tiled sill and side returns at the original footprint. The rear
// interior image moves behind the merchandise for parallax through the glass.
export function showroomBay({ face, block, slab, line, small }, kind, j, count, a, b, top) {
  const wood = 0x58321e,
    brass = 0xc0934b,
    cream = 0xffe6b2
  const mid = (a + b) / 2
  const batik = kind === 'batik'
  const counter = kind === 'cafe'
  if (batik) {
    for (const x of [a, b]) block(x - 0.065, x + 0.065, 0.17, top, 0, 0.27, wood)
    face(a, b, top - 0.52, top, 0.274, 0xffffff, 'ukir', (b - a) / 2.08, 1)
    for (const y of [top - 0.55, top - 0.03, 0.21]) block(a, b, y, y + 0.042, 0.24, 0.3, brass)
    if (j === Math.floor(count / 2))
      for (const x of [mid - 0.052, mid + 0.052])
        small(x - 0.019, x + 0.019, 1.02, 1.43, 0.28, 0.33, brass)
  }
  if (j === Math.floor(count / 2)) return
  const shelf = (x, w, y, z, d, c) => block(x - w / 2, x + w / 2, y, y + 0.054, z - d, z, c)
  if (batik) {
    const width = Math.min(2.24, b - a - 0.4)
    const rail = 1.86 + 0.18 * (j % 2)
    for (const s of [-1, 1]) {
      const x = mid + (s * width) / 2
      block(x - 0.033, x + 0.033, 0.19, rail + 0.09, -0.49, -0.42, wood)
      block(x - 0.12, x + 0.12, 0.19, 0.32, -0.64, -0.28, wood)
    }
    line([mid - width / 2 - 0.1, rail, -0.45], [mid + width / 2 + 0.1, rail, -0.45], 0.041, brass)
    for (let k = 0; k < 4; k++) {
      const x = mid - width / 2 + 0.035 + (width * k) / 4
      const y = 0.53 + 0.09 * ((k + j) % 3)
      const end = x + width / 4 - 0.065
      const tint = [0xffcca4, 0x8ccaff, 0xff9d83, 0xffedbe][(k + j) % 4]
      face(x, end, y, rail, -0.4, tint, 'cloth', 1, 1)
      slab(x, end, rail, -0.5, -0.4, wood)
      for (const h of [y + 0.037, rail - 0.074]) small(x, end, h, h + 0.018, -0.4, -0.39, brass)
    }
  } else if (counter) {
    block(a + 0.14, b - 0.14, 0.19, 0.99, -1.05, -0.57, wood)
    shelf(mid, b - a - 0.16, 0.99, -0.49, 0.65, 0xaa7043)
    for (let x = a + 0.21; x < b - 0.14; x += 0.115)
      small(x, x + 0.045, 0.21, 0.99, -0.57, -0.54, 0x936038)
    // Espresso machine, drip tray, cups and pendant shades.
    const x = mid - 0.32
    block(x - 0.47, x + 0.47, 1.05, 1.54, -0.87, -0.57, 0x263032)
    block(x - 0.49, x + 0.49, 1.39, 1.56, -0.58, -0.48, 0xc9c6b4)
    shelf(x, 1, 1.05, -0.42, 0.22, 0x878e8e)
    for (const s of [-1, 1]) {
      const d = x + s * 0.235
      small(d - 0.062, d + 0.062, 1.31, 1.39, -0.55, -0.48, brass)
      small(d - 0.068, d + 0.068, 1.105, 1.219, -0.55, -0.43, cream)
      const X = mid + s * (b - a) * 0.27
      const height = top - 0.62 + s * 0.08
      line([X, top, -0.85], [X, height, -0.85], 0.015, wood)
      block(X - 0.16, X + 0.16, height - 0.08, height, -1, -0.7, 0xa75c2b)
      block(X - 0.112, X + 0.112, height - 0.108, height - 0.08, -0.95, -0.74, cream)
    }
    for (let k = 0; k < 3; k++) {
      const d = mid + 0.38 + k * 0.18
      small(d, d + 0.135, 1.045, 1.245, -0.8, -0.6, k % 2 ? 0x804018 : 0xe0ab6b)
      small(d, d + 0.135, 1.245, 1.27, -0.8, -0.6, 0x211c19)
    }
  } else {
    const books = kind === 'books'
    const palette = books
      ? [0x7e2f21, 0x31526a, 0xc59b56, 0xefe0b7, 0x3b5846]
      : [0xefba35, 0xa02b25, 0x88afcd, 0xe7e5d9, 0x306d41]
    const w = Math.min((b - a) * 0.68, 2.24)
    for (let level = 0; level < 3; level++) {
      const y = 0.24 + level * 0.35
      const z = -0.22 - level * 0.21
      shelf(mid, w, y, z, 0.31, books ? wood : 0xaab3b4)
      for (let k = 0; k < 12; k++) {
        const x = mid - w * 0.5 + 0.02 + (k * (w - 0.04)) / 12
        const h = 0.146 + 0.036 * ((k * 7 + j + level) % 4)
        const color = palette[(k + level * 3 + j) % 5]
        small(x, x + w / 12 - 0.017, y + 0.054, y + 0.054 + h, z - 0.21, z - 0.032, color)
        small(x, x + w / 12 - 0.017, y + 0.085, y + 0.106, z - 0.032, z - 0.028, cream)
      }
    }
  }
}

export function portico({ face, block, small }, w, base, count) {
  const timber = 0x633321
  block(-0.2, w + 0.2, base - 0.39, base - 0.02, 2.43, 2.72, timber)
  face(0, w, base - 0.36, base - 0.07, 2.73, 0xffffff, 'ukir', Math.round(w / 1.16), 1)
  for (const y of [base - 0.41, base - 0.04, base + 0.64])
    block(-0.24, w + 0.24, y, y + 0.052, 2.72, 2.98, 0xcdab69)
  for (let i = 0; i <= count; i++) {
    const x = 0.34 + ((w - 0.68) * i) / count
    for (const y of [0.67, base - 0.58]) block(x - 0.188, x + 0.188, y, y + 0.063, 2.139, 2.54, timber)
    for (const s of [-1, 1]) {
      if ((!i && s < 0) || (i === count && s > 0)) continue
      for (let k = 0; k < 4; k++) {
        const d = x + s * (0.235 + 0.093 * k)
        small(d - 0.051, d + 0.051, base - 0.87 + 0.125 * k, base - 0.37, 2.32, 2.45, timber)
      }
    }
  }
}
