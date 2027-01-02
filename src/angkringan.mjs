// Fictional menus, in road coordinates. No calls to the city's seeded RNG.
export const stalls = [
  [-747, 'SOTO SOLO', 'Sapi  •  Ayam kampung', 0x236858, 'soup'],
  [-448, 'SERABI', 'Original  •  Cokelat', 0x8e3928, 'cakes'],
  [-221, 'ES DAWET', 'Gula jawa  •  Santan', 0x346445, 'drinks'],
  [-103, 'SATE BUNTEL', 'Kambing  •  Kecap', 0x923321, 'grill'],
  [65, 'WEDANG', 'Jahe  •  Uwuh  •  Ronde', 0x17565b, 'drinks'],
  [168, 'ANGKRINGAN', 'Nasi kucing  •  Sate  •  Teh', 0x9c3021, 'rice'],
  [246, 'TIMLO SOLO', 'Sosis solo  •  Telur pindang', 0x284467, 'soup'],
  [405, 'NASI LIWET', 'Ayam suwir  •  Areh', 0x365737, 'rice'],
  [593, 'JADAH BAKAR', 'Manis  •  Gurih', 0x733447, 'grill'],
  [752, 'KUE LEKER', 'Pisang  •  Cokelat', 0x704125, 'cakes'],
].map(([X, name, menu, paint, food]) => ({ X, name, menu, paint, food }))

// Two columns of five signs. Leave gutters around the ink for mipmaps.
export function paintMenus(ctx) {
  for (const [i, { name, menu, paint }] of stalls.entries()) {
    ctx.save()
    ctx.translate((i % 2) * 512, Math.floor(i / 2) * 192)
    ctx.fillStyle = '#' + paint.toString(16)
    ctx.fillRect(0, 0, 512, 192)
    ctx.strokeStyle = ctx.fillStyle = '#ffd177'
    ctx.lineWidth = 3
    ctx.strokeRect(12, 12, 488, 168)
    for (const x of [33, 479]) {
      for (const y of [37, 96, 155]) {
        ctx.beginPath()
        ctx.moveTo(x, y - 13)
        ctx.lineTo(x + 9, y)
        ctx.lineTo(x, y + 13)
        ctx.lineTo(x - 9, y)
        ctx.fill()
      }
    }
    ctx.textAlign = 'center'
    ctx.font = 'bold 23px Arial'
    ctx.fillText('W E D A N G A N   •   S O L O', 256, 44)
    ctx.font = 'bold 69px Georgia, serif'
    ctx.fillStyle = '#371b12'
    ctx.fillText(name, 258, 118, 405)
    ctx.fillStyle = '#fff4cf'
    ctx.fillText(name, 256, 114, 405)
    ctx.font = 'bold 30px Arial'
    ctx.fillText(menu, 256, 157, 398)
    ctx.restore()
  }
}

// The frame and painted panels stay visible down the road. Small pieces use
// the shared, short-range 'fine' batch and never enter the shadow pass.
export function cart({ at, tube }, index, { tri, quad, bar, lamp }) {
  const { paint, food } = stalls[index]
  const timber = 0x663e27,
    brass = 0xd3a055,
    cloth = 0xffe8ae,
    iron = 0x2d2b28
  function sign(p, q, r, s) {
    const u = (index % 2) * 0.5 + 0.004,
      v = 1 - Math.floor(index / 2) * 0.2 - 0.194
    const w = u + 0.492,
      h = v + 0.188
    tri('name-stalls', 0xffffff, p, q, r, [u, v, w, v, w, h])
    tri('name-stalls', 0xffffff, r, s, p, [w, h, u, h, u, v])
  }
  const beam = (p, q, size, c) => bar(at(...p), at(...q), size, c, 'fine')
  function shelf(x, y, z, w, d, c, mat = 'fine') {
    quad(
      mat,
      c,
      at(x - w / 2, y, z + d / 2),
      at(x + w / 2, y, z + d / 2),
      at(x + w / 2, y, z - d / 2),
      at(x - w / 2, y, z - d / 2),
    )
  }
  function front(x, y, z, w, h, c, mat = 'fine') {
    quad(mat, c, at(x - w / 2, y, z), at(x + w / 2, y, z), at(x + w / 2, y + h, z), at(x - w / 2, y + h, z))
  }
  shelf(0, 0.046, 0.25, 3.36, 2.75, 0xffffff, 'shade')
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) tube([d, 0, s], [d, 2.52, s], 0.049, timber)
    const side = (dir, offset) => {
      const pt = (z, y) => at(s * offset, y, z * dir)
      sign(pt(-1, 1.79), pt(1, 1.79), pt(1, 2.4), pt(-1, 2.4))
    }
    side(-s, 1.02)
    side(s, 1.01)
    // Pitched canvas folds over both ends of the bamboo ridge.
    for (let i = 0; i < 9; i++) {
      const l = (i - 4.5) * 0.28,
        r = l + 0.28
      const c = i % 3 === index % 3 ? cloth : paint
      quad('flat', c, at(l, 2.81, 0), at(r, 2.81, 0), at(r, 2.5, 1.22 * s), at(l, 2.5, 1.22 * s))
      front(l + 0.14, 2.39, 1.22 * s, 0.28, 0.11, c, 'flat')
    }
    tube([s, 2.45, -1.12], [s, 2.45, 1.12], 0.053, timber)
    quad('flat', timber, at(s, 0.24, 0.19), at(s, 0.24, 1), at(s, 0.99, 1), at(s, 0.99, 0.19))
    // Recessed hanging bulb, linked to the shop schedule.
    const x = s * 0.78
    beam([x, 2.46, 0.82], [x, 1.91, 0.82], 0.012, iron)
    beam([x, 1.96, 0.82], [x, 1.89, 0.82], 0.089, brass)
    tube([x, 1.9, 0.82], [x, 1.79, 0.82], 0.054, 0xfff3c9)
    lamp(at(x, 1.83, 0.82), 'bulb')
  }
  sign(at(-1.04, 1.93, 1.08), at(1.04, 1.93, 1.08), at(1.04, 2.48, 1.08), at(-1.04, 2.48, 1.08))
  shelf(0, 1, 0.59, 2.18, 0.9, 0xba7842, 'flat')
  front(0, 0.22, 1, 2, 0.75, timber, 'flat')
  for (let i = -5; i <= 5; i++) front(i * 0.18, 0.255, 1.01, 0.169, 0.66, i % 2 ? 0x935330 : 0x804325)
  for (const y of [0.22, 0.91]) front(0, y, 1.045, 2.18, 0.088, brass, 'flat')
  sign(at(-0.79, 0.325, 1.03), at(0.79, 0.325, 1.03), at(0.79, 0.85, 1.03), at(-0.79, 0.85, 1.03))
  // Dishes, pots and tumblers are tapered rings with a closed top.
  function vessel(x, y, z, r, R, h, c, top = c, n = 8) {
    const rim = (i, rad, H) =>
      at(x + rad * Math.cos((i * 2 * Math.PI) / n), H, z + rad * Math.sin((i * 2 * Math.PI) / n))
    let a = rim(0, r, y),
      b = rim(0, R, y + h)
    for (let i = 1; i <= n; i++) {
      const u = rim(i, r, y),
        v = rim(i, R, y + h)
      quad('fine', c, a, b, v, u)
      tri('fine', top, b, at(x, y + h, z), v)
      a = u
      b = v
    }
  }
  // A lidded stockpot or copper tea kettle, complete with side handles.
  const pot = food === 'soup',
    x = 0.652,
    z = 0.56,
    R = pot ? 0.25 : 0.17,
    H = pot ? 1.39 : 1.26
  vessel(x, 1, z, R * 0.84, R, H - 1, pot ? 0xb1ae9f : 0xa56336)
  vessel(x, H, z, R + 0.018, 0.055, 0.058, 0xd6cdb6)
  vessel(x, H + 0.058, z, 0.035, 0.042, 0.044, iron)
  for (const s of [-1, 1]) beam([x + s * R, H - 0.08, z], [x + s * (R + 0.073), H - 0.08, z], 0.034, iron)
  if (!pot) {
    beam([x - 0.13, 1.08, z], [x - 0.27, 1.27, z], 0.04, brass)
    for (let i = 0; i < 6; i++) {
      const arc = (j) => [
        x + 0.157 * Math.cos((j * Math.PI) / 6),
        1.24 + 0.236 * Math.sin((j * Math.PI) / 6),
        z,
      ]
      beam(arc(i), arc(i + 1), 0.019, iron)
    }
  }
  const drinks = food === 'drinks',
    cakes = food === 'cakes'
  if (drinks || cakes) {
    for (const d of [-0.89, 0.04]) beam([d, 1, 0.83], [d, 1.39, 0.83], 0.022, timber)
    shelf(-0.425, 1.31, 0.69, 0.98, 0.37, timber)
    front(-0.425, 1.28, 0.88, 0.98, 0.047, brass)
  }
  if (food === 'rice' || food === 'grill') {
    shelf(-0.47, 1.02, 0.56, 0.93, 0.61, iron)
    for (let i = 0; i < 7; i++) {
      const d = -0.83 + i * 0.114
      beam([d, 1.064, 0.29], [d, 1.064, 0.99], 0.011, cloth)
      for (let j = 0; j < 3; j++)
        beam(
          [d, 1.065, 0.36 + j * 0.13],
          [d, 1.065, 0.477 + j * 0.13],
          0.059,
          (i + j) % 3 ? 0x98411e : 0xd9943a,
        )
    }
    for (let i = 0; i < 3; i++)
      vessel(0.18, 1, 0.34 + i * 0.235, 0.135, 0.044, 0.151, food === 'rice' ? 0x67703d : 0xbb7129, cloth, 4)
  } else {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 4; i++) {
        const d = -0.805 + i * 0.244,
          y = j && !pot ? 1.32 : 1.008,
          depth = pot ? 0.4 + j * 0.3 : 0.68
        if (drinks) {
          vessel(d, y, depth, 0.067, 0.081, 0.164, [0xe7b456, 0x863014, 0xc8d392][(i + j) % 3], 0x73341c)
          beam([d, y + 0.15, depth], [d + 0.047, y + 0.235, depth], 0.008, cloth)
        } else {
          vessel(
            d,
            y,
            depth,
            0.067,
            0.115,
            pot ? 0.109 : 0.048,
            pot ? 0xe9e3cc : 0x707637,
            pot ? 0xc27c35 : 0xf1ca7b,
          )
          vessel(
            d,
            y + (pot ? 0.11 : 0.05),
            depth,
            0.062,
            0.037,
            0.032,
            pot ? 0x699349 : i % 2 ? 0x744424 : cloth,
            undefined,
            5,
          )
        }
      }
  }
  for (let i = 0; i < 3; i++) {
    const d = -0.23 + 0.174 * i
    vessel(d, 1, 0.222, 0.052, 0.046, 0.18, [0x4d2518, 0xd13c17, 0xddae4f][i], undefined, 6)
    vessel(d, 1.18, 0.222, 0.031, 0.021, 0.042, cloth, undefined, 6)
  }
}
