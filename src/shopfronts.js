// Detail the shop atlas in world units. The openings and signs in the source
// tiles remain visible between the posts and below the projecting canopies.
export function shopfronts({ lamp, quad, bar, mat, texture, tri }) {
  mat(
    'threshold',
    texture(512, 128, (c) => {
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 16; x++) {
          c.fillStyle = '#635848'
          c.fillRect(x * 32, y * 32, 32, 32)
          c.fillStyle = y === 3 ? '#715443' : '#c8bda7'
          c.fillRect(x * 32, y * 32, 31, 31)
          if (y > 0) {
            c.save()
            c.translate(x * 32 + 16, y * 32 + 16)
            c.rotate(Math.PI / 4)
            c.fillStyle = y === 3 ? '#d6ae69' : '#84796a'
            c.fillRect(-7, -7, 14, 14)
            c.restore()
          }
        }
    }),
  )
  // Indigo and soga cloth swatches for the batik displays.
  mat(
    'cloth',
    texture(128, 256, (c) => {
      c.fillStyle = '#291e19'
      c.fillRect(0, 0, 128, 256)
      for (let y = 0; y <= 256; y += 32)
        for (let x = 0; x <= 128; x += 32) {
          const dx = x + (y % 64 ? 16 : 0)
          c.strokeStyle = '#dcab67'
          c.lineWidth = 2
          for (const d of [-1, 1]) {
            c.beginPath()
            c.ellipse(dx, y, 17, 6, d * 0.79, 0, Math.PI * 2)
            c.stroke()
          }
          c.fillStyle = '#fff2cc'
          c.fillRect(dx - 2, y - 2, 4, 4)
        }
    }),
  )
  // Thin panes share the existing street environment. MeshStandardMaterial
  // applies Fresnel to its specular lobe, including at grazing angles.
  mat('shopGlass', null, {
    color: 0x455c68,
    roughness: 0.16,
    envMapIntensity: 1.45,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    opacity: 0.29,
  })
  // Four bays share one draw per city chunk. Separate gutters prevent
  // the adjacent artwork bleeding across the edges in the mip chain.
  mat(
    'fittings',
    texture(1024, 512, (c) => {
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate((i % 2) * 512, Math.floor(i / 2) * 256)
        c.fillStyle = ['#d8d4c5', '#546162', '#822e1f', '#14544e'][i]
        c.fillRect(0, 0, 512, 256)
        if (!i) {
          c.fillStyle = '#414448'
          c.beginPath()
          c.arc(175, 128, 102, 0, 2 * Math.PI)
          c.fill()
          c.strokeStyle = '#b8b8ae'
          c.lineWidth = 4
          for (let r = 26; r < 106; r += 10) {
            c.beginPath()
            c.arc(175, 128, r, 0, 2 * Math.PI)
            c.stroke()
          }
          c.fillStyle = '#878681'
          for (let k = 0; k < 14; k++) c.fillRect(346, 91 + k * 8, 114, 4)
          c.fillStyle = '#14848c'
          c.fillRect(351, 42, 91, 23)
        } else if (i === 1) {
          for (let y = 3; y < 256; y += 12) {
            c.fillStyle = '#96a3a2'
            c.fillRect(0, y, 512, 4)
            c.fillStyle = '#283231'
            c.fillRect(0, y + 7, 512, 2)
          }
        } else {
          c.strokeStyle = c.fillStyle = '#ffe1ab'
          c.lineWidth = 6
          c.strokeRect(14, 14, 484, 228)
          c.textAlign = 'center'
          c.font = 'bold 74px Georgia'
          c.fillText(i === 2 ? 'Wedang' : 'Pasar Sore', 256, 115, 449)
          c.font = 'bold 39px Arial'
          c.fillText(i === 2 ? 'JAHE  •  RONDE' : 'BATIK  •  KRIYA', 256, 190)
        }
        c.restore()
      }
    }),
  )
  function decal(pt, i, a, b, y, h, z) {
    const l = (i % 2) * 0.5 + 0.005,
      r = l + 0.49,
      v = i < 2 ? 0.51 : 0.01,
      t = v + 0.48
    const A = pt(a, y, z),
      B = pt(b, y, z),
      C = pt(b, y + h, z),
      D = pt(a, y + h, z)
    tri('fittings', 0xffffff, A, B, C, [l, v, r, v, r, t])
    tri('fittings', 0xffffff, C, D, A, [r, t, l, t, l, v])
  }
  const iron = 0x293632,
    ivory = 0xf8e5be,
    timber = 0x673d25
  const colours = [0x723622, 0x9c3332, 0x216456, 0xaf2624, 0x71311c, 0xd99840, 0x1f4763, 0x543626]
  return (pt, lo, hi, h, index, y) => {
    const width = hi - lo
    const heritage = index >= 8 && index < 12,
      modern = index >= 12
    const accent = colours[index % 8]
    const line = (p, q, r, c) => bar(pt(...p), pt(...q), r, c, r < .036 ? 'fine' : 'flat')
    const face = (a, b, bottom, top, z, c, m = 'flat') =>
      quad(m, c, pt(a, bottom, z), pt(b, bottom, z), pt(b, top, z), pt(a, top, z))
    const shelf = (a, b, Y, near, far, c, fall = 0) =>
      quad('flat', c, pt(a, Y, near), pt(b, Y, near), pt(b, Y - fall, far), pt(a, Y - fall, far))
    const post = (x, a, b, z, r, c) => line([x, a, z], [x, b, z], r, c)
    const rail = (a, b, Y, z, r, c) => line([a, Y, z], [b, Y, z], r, c)
    const left = lo + 0.21,
      right = hi - 0.21
    if (width < 2 || y < 1.8) return
    const overhang = modern ? 1.32 : 1.56
    const top = y - 0.15
    if (index === 2 || index === 4 || index === 10) {
      const height = index === 4 ? top * 0.73 : top * 0.31
      decal(pt, 1, left, right, top - height - 0.16, height, 0.16)
      rail(left, right, top - height - 0.16, 0.18, 0.039, iron)
    }
    if ((index === 7 || index === 9 || index === 14) && width > 3.8) {
      const x = left + 0.58
      const z = overhang - 0.18
      for (const d of [-0.39, 0.39]) post(x + d, top - 0.32, top, z, 0.017, iron)
      decal(pt, index === 7 ? 2 : 3, x - 0.56, x + 0.56, top - 0.82, 0.54, z)
    }
    if (lo === 0 && h > 5.8 && !heritage) {
      const x = right - 0.55,
        y = h - 0.98
      face(x - 0.46, x + 0.46, y, y + 0.56, 0.455, 0xc2bdaa)
      decal(pt, 0, x - 0.46, x + 0.46, y, y + 0.56, 0.46)
      for (const d of [-0.46, 0.46]) {
        const u = x + d
        quad('flat', 0xc8c9c0, pt(u, y, 0), pt(u, y, 0.46), pt(u, y + 0.56, 0.46), pt(u, y + 0.56, 0))
      }
      shelf(x - 0.47, x + 0.47, y + 0.56, 0, 0.46, 0xdad8cc)
      shelf(x - 0.47, x + 0.47, y, 0, 0.46, 0x727978)
      post(right - 0.04, top, y + 0.2, 0.2, 0.046, ivory)
      for (let k = 0; k < 4; k++) {
        const cable = (t) => [lo + width * t, y + 0.13 - 0.37 * 4 * t * (1 - t), 0.16]
        line(cable(k / 4), cable((k + 1) / 4), 0.016, iron)
      }
    }
    const striped = [0, 1, 3, 5, 7, 9, 11].includes(index)
    const n = striped ? 2 * Math.round(width / 0.86) + 1 : 1
    for (let j = 0; j < n; j++) {
      const a = lo + (j * width) / n,
        b = lo + ((j + 1) * width) / n
      const col = j % 2 ? ivory : accent
      shelf(a, b, y + 0.09, 0, overhang, col, 0.25)
      face(a, b, top - 0.135, top, overhang, col)
    }
    rail(lo, hi, top - 0.145, overhang, 0.018, striped ? ivory : iron)
    for (const [x, d] of [
      [left, 1],
      [right, -1],
    ]) {
      post(x, 0.05, top, 0.145, 0.092, heritage ? timber : iron)
      for (const Y of [0.21, top - 0.15]) post(x, Y - 0.07, Y + 0.07, 0.14, 0.135, ivory)
      line([x, top - 0.62, 0.13], [x, top - 0.08, overhang - 0.05], 0.033, iron)
      if (heritage || index === 0 || index === 7) {
        for (let i = 0; i < 3; i++) post(x + d * (i + 1) * 0.072, 0.1, top, 0.126, 0.027, timber)
      }
    }
    // An entrance between two individually framed, reflective window panes.
    if (![1, 3, 5, 6].includes(index)) {
      for (const s of [-1, 1]) {
        const x = s < 0 ? left : right,
          inner = (lo + hi) / 2 + s * Math.min(0.87, width * 0.19)
        face(Math.min(inner, x), Math.max(inner, x), 0.19, top - 0.14, 0.089, 0xffffff, 'shopGlass')
        post(inner, 0.1, top, 0.09, 0.044, iron)
        rail(x, inner, 0.23, 0.12, 0.046, iron)
      }
    }
    for (const f of [0.22, 0.78]) {
      const x = lo + width * f
      post(x, top - 0.32, top, 0.94, 0.014, iron)
      post(x, top - 0.39, top - 0.3, 0.94, 0.136, iron)
      lamp(pt(x, top - 0.45, 0.94), 'bulb')
      post(x, top - 0.46, top - 0.39, 0.94, 0.083, 0xffdd94)
    }
    if (index === 0 || index === 14) {
      const x = right - 0.68
      for (const p of [x - 0.54, x + 0.54]) {
        post(p, 0.1, 1.62, 0.85, 0.026, timber)
        line([p, 0.092, 0.52], [p, 0.092, 1.17], 0.045, timber)
      }
      rail(x - 0.628, x + 0.628, 1.577, 0.85, 0.033, timber)
      for (let i = 0; i < 3; i++) {
        const a = x - 0.511 + i * 0.345
        face(a, a + 0.333, 0.348 + i * 0.05, 1.61, 0.89, [0xe2edff, 0xb1caff, 0xffbc9d][i], 'cloth')
        for (const y of [0.395, 1.54]) rail(a, a + 0.334, y + (y < 1 ? i * 0.05 : 0), 0.893, 0.011, ivory)
      }
    }
    if (index === 5 || index === 7) {
      const x = (lo + hi) / 2
      shelf(x - 0.765, x + 0.765, 0.902, 0.17, 0.85, 0xb87742)
      face(x - 0.765, x + 0.765, 0.083, 0.902, 0.844, 0x714329)
      for (let j = -7; j <= 7; j++) post(x + j * 0.098, 0.085, 0.895, 0.864, 0.031, 0xaa6e40)
      for (let j = -2; j <= 2; j++) {
        post(x + j * 0.215, 0.904, 1.094, 0.615, 0.076, j % 2 ? 0xe1b980 : ivory)
        post(x + j * 0.215, 1.094, 1.111, 0.615, 0.08, iron)
      }
    }
    if (heritage) {
      const level = h * 0.495
      shelf(lo, hi, level, 0, 0.762, ivory)
      face(lo, hi, level - 0.136, level, 0.762, 0xc7af90)
      for (const f of [0.06, 0.14, 0.92]) rail(left, right, level + f, 0.704, 0.035, iron)
      const balusters = Math.round(width / 0.29)
      for (let j = 0; j <= balusters; j++) {
        const x = left + ((right - left) * j) / balusters
        post(x, level, level + 0.921, 0.704, 0.019, iron)
        if (j % 2 === 0) post(x, level + 0.37, level + 0.48, 0.704, 0.042, 0x9b7441)
      }
      for (let i = 0; i < 3; i++) {
        const x = left + 0.28 + i * 0.318
        post(x, level, level + 0.316, 0.426, 0.167, 0xae5e37)
        for (let k = -2; k <= 2; k++)
          line(
            [x, level + 0.255, 0.425],
            [x + k * 0.095, level + 0.712 - 0.093 * Math.abs(k), 0.49 + 0.067 * k],
            0.069,
            k % 2 ? 0x39603a : 0x6a8738,
          )
      }
      // Clay pantiles and projecting eaves.
      quad(
        'roof',
        0xb56442,
        pt(lo, h - 0.12, 0.72),
        pt(hi, h - 0.12, 0.72),
        pt(hi, h + 0.28, -0.18),
        pt(lo, h + 0.28, -0.18),
        width,
        1,
      )
      rail(lo, hi, h - 0.119, 0.72, 0.062, timber)
    } else if (modern) {
      face(left, right, h * 0.606, h * 0.93, 0.059, 0xffffff, 'shopGlass')
      for (let j = 0; j <= 4; j++)
        post(left + ((right - left) * j) / 4, h * 0.602, h * 0.94, 0.125, 0.042, iron)
      for (let j = 0; j < 3; j++) shelf(lo, hi, h - 0.12 - 0.162 * j, 0, 0.59, iron, 0.048)
    }
  }
}

// Tropical side elevations. Use the same bay spacing as the window texture
// so the projecting sills and sun shades line up with each storey.
export function sideWalls({ quad, bar, mat, texture }) {
  mat(
    'roster',
    texture(
      256,
      64,
      (c) => {
        c.fillStyle = '#cab293'
        c.fillRect(0, 0, 256, 64)
        for (let i = 0; i < 4; i++) {
          c.save()
          c.translate(32 + i * 64, 32)
          c.rotate(Math.PI / 4)
          c.fillStyle = '#866753'
          c.fillRect(-21, -21, 42, 42)
          c.fillStyle = '#302d2a'
          c.fillRect(-15, -15, 32, 32)
          c.restore()
        }
      },
      true,
    ),
  )
  mat(
    'drips',
    texture(
      256,
      128,
      (c) => {
        const shade = c.createLinearGradient(0, 0, 0, 128)
        shade.addColorStop(0, '#231f1acf')
        shade.addColorStop(0.27, '#493a3033')
        shade.addColorStop(1, '#382f2400')
        c.fillStyle = shade
        c.fillRect(0, 0, 256, 128)
        for (let j = 0; j < 72; j++) c.fillRect((j * 37) % 256, 0, 1 + (j % 3), 21 + ((j * 71) % 102))
      },
      true,
    ),
    { transparent: true, depthWrite: false },
  )
  return (pt, length, h, style) => {
    const floors = Math.max(1, Math.round(h / 3.6)),
      level = h / floors
    const bays = Math.max(1, Math.round(length / 4.5)),
      width = length / bays
    const timber = [0x664335, 0x365755, 0x855135, 0x534c40, 0x7f3930, 0x384f5b][style]
    const line = (d, y, t, Y, r, c, n = 0.1) => bar(pt(d, y, n), pt(t, Y, n), r, c)
    const face = (l, r, b, t, n, c, m = 'flat', repeat = 1) =>
      quad(m, c, pt(l, b, n), pt(r, b, n), pt(r, t, n), pt(l, t, n), repeat)
    face(0, length, 0, 0.45, 0.024, 0x796f62)
    line(0, 0.46, length, 0.46, 0.052, 0xb5a997)
    line(0.16, 0.09, 0.16, h, 0.066, 0x685f51, 0.16)
    for (let y = 0.7; y < h; y += 2.45) line(0.055, y, 0.26, y, 0.026, 0x43392d, 0.16)
    for (let floor = 0; floor < Math.min(floors, 4); floor++) {
      const top = level * (floor + 1)
      face(0, length, top - 0.86, top, 0.028, 0xffffff, 'drips', bays)
      line(0, top, length, top, 0.104, 0xd5c6ac)
      if (style % 3 === 0) continue
      for (let j = 0; j < bays; j++) {
        const a = j * width + 0.19,
          b = (j + 1) * width - 0.19
        const y = top - level * 0.15
        quad('flat', timber, pt(a, y), pt(b, y), pt(b, y - 0.11, 0.57), pt(a, y - 0.11, 0.57))
        line(a, y - 0.11, b, y - 0.11, 0.049, timber, 0.57)
        for (const edge of [a + 0.08, b - 0.08])
          bar(pt(edge, y - 0.39, 0.04), pt(edge, y - 0.11, 0.51), 0.029, 0x53483a)
        line(a, top - level * 0.75, b, top - level * 0.75, 0.075, 0xd8cbb8)
        if (level > 2.8) face(a, b, y + 0.072, top - 0.152, 0.057, 0xffffff, 'roster', 3)
        if ((j + floor + style) % 3 === 1) {
          for (const m of [0.25, 0.75]) {
            const d = j * width + m * width
            face(d - 0.22, d + 0.22, y - 1.35, y - 0.18, 0.13, timber)
            for (let k = 0; k < 6; k++)
              line(d - 0.21, y - 0.26 - k * 0.177, d + 0.21, y - 0.26 - k * 0.177, 0.038, 0x493a32, 0.163)
          }
        }
      }
    }
  }
}
