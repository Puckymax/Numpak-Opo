import { interior } from './pasar-interior'
import { plaza } from './pasar-plaza'
import { pasarPoint as at, pasarAxis } from './pasar-layout.mjs'
import { stationKit } from './station-kit'

const plaster = 0xffedcf,
  stone = 0x524b46,
  red = 0xb53128,
  brown = 0x422b22,
  slate = 0x3c4549
const brass = 0xd0a15f,
  teal = 0x204844,
  shadow = 0x302a28
const tau = Math.PI * 2

function clockDial(c) {
  c.translate(256, 256)
  c.fillStyle = '#192d2c'
  c.fillRect(-256, -256, 512, 512)
  c.fillStyle = '#fff4d7'
  c.beginPath()
  c.arc(0, 0, 237, 0, tau)
  c.fill()
  c.fillStyle = '#17282a'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 52px serif'
  for (let i = 0; i < 60; i++) {
    c.rotate(tau / 60)
    c.fillRect(-3, -229, 6, (i + 1) % 5 ? 10 : 23)
    if ((i + 1) % 5 === 0) {
      c.save()
      c.translate(0, -174)
      c.rotate((-tau * (i + 1)) / 60)
      c.fillText(String((i + 1) / 5), 0, 0)
      c.restore()
    }
  }
  for (const [angle, len, w] of [
    [10.166 / 12, 120, 19],
    [10 / 60, 165, 13],
  ]) {
    c.save()
    c.rotate(tau * angle)
    c.fillRect(-w / 2, -len, w, len + 28)
    c.restore()
  }
  c.fillStyle = '#ae3926'
  c.beginPath()
  c.arc(0, 0, 18, 0, tau)
  c.fill()
}

function windowPane(c) {
  const glass = c.createLinearGradient(0, 0, 0, 768)
  glass.addColorStop(0, '#12171d')
  glass.addColorStop(0.62, '#465865')
  glass.addColorStop(1, '#20272c')
  c.fillStyle = glass
  c.fillRect(0, 0, 240, 768)
  c.fillStyle = '#96a29c'
  for (let i = 0; i < 3; i++) c.fillRect(7 + i * 110, 112, 6, 656)
  for (let i = 0; i <= 5; i++) c.fillRect(0, 112 + i * 128, 240, 5)
  c.strokeStyle = '#777f7d'
  c.lineWidth = 4
  for (let i = 0; i <= 6; i++) {
    c.beginPath()
    c.moveTo(120, 115)
    c.lineTo(120 + 108 * Math.cos((i * Math.PI) / 6), 115 - 108 * Math.sin((i * Math.PI) / 6))
    c.stroke()
  }
  c.fillStyle = '#ffffff0c'
  for (let i = 0; i < 7; i++) c.fillRect((i % 2) * 110 + 14, 118 + ((i * 3) % 5) * 128, 100, 120)
}

function letters(c) {
  c.fillStyle = '#a52b24'
  c.fillRect(0, 0, 1536, 176)
  c.font = '116px sans-serif'
  c.textAlign = 'center'
  c.shadowColor = '#341916'
  c.shadowOffsetX = 6
  c.shadowOffsetY = 9
  c.shadowBlur = 4
  c.fillStyle = '#fbe4bd'
  const text = 'PASAR GEDE'
  for (let i = 0; i < text.length; i++) c.fillText(text[i], 768 + (i - 4.5) * 99, 128)
  for (const s of [-1, 1])
    for (let j = -1; j <= 1; j++) c.fillRect(768 + s * 535, 85 + j * 14, s * (155 - 40 * Math.abs(j)), 4)
}

export function pasarGede(kit) {
  const { mat, texture, quad, tri, bar, furniture } = kit
  const local = stationKit(at, ...pasarAxis, kit)
  const { point: p, beam, block, solid, face, ground } = local
  for (const x of [-16, -7, 0, 7, 16]) kit.lamp(p(x, 0.3, -37), 'wash')
  mat('pasarDial', texture(512, 512, clockDial))
  mat('pasarGlass', texture(240, 768, windowPane))
  mat('pasarName', texture(1536, 176, letters))

  // A flared hip roof built from nested rings. The lower eaves curve up at
  // each corner. The top follows a second, much steeper pitch.
  function roof(x, z, w, d, h, rise, tint = 0x54423c) {
    const ring = (a, b, y, lift) => {
      const v = []
      for (const s of [-1, 1]) {
        for (const f of [1, 0.87, 0, -0.87])
          v.push(p(x + (s * f * a) / 2, y + (f === 1 ? lift : 0), z + (s * b) / 2))
        for (const f of [1, 0.87, 0, -0.87])
          v.push(p(x - (s * a) / 2, y + (f === 1 ? lift : 0), z + (s * f * b) / 2))
      }
      return v
    }
    const layers = [
      [0, 0, 0.36],
      [0.19, 0.093, 0.18],
      [0.43, 0.38, 0.06],
      [0.39, 0.4, 0.25],
      [0.52, 0.52, 0.08],
      [0.83, 1, 0.06],
    ]
    let last
    for (const [shrink, t, lift] of layers) {
      const a = w - shrink * Math.min(w, d),
        b = d - shrink * Math.min(w, d)
      const row = ring(a, b, h + rise * t, lift)
      for (let i = 0; i < row.length; i++) {
        const j = (i + 1) % row.length
        if (last) {
          const length = Math.hypot(...last[i].map((q, k) => q - last[j][k]))
          quad('roof', tint, last[i], last[j], row[j], row[i], length / 2.2, (row[i][1] - last[i][1]) * 1.35)
          if (i % 4 === 0) bar(last[i], row[i], 0.095, 0x756154)
        }
        if (!last || t === 0.4 || t === 1) bar(row[i], row[j], 0.105, brown)
      }
      last = row
    }
    block(x, h + rise, z, w - 0.83 * Math.min(w, d), 0.12, d - 0.83 * Math.min(w, d), tint)
    for (const s of [-1, 1]) {
      const edge = (w - 0.83 * Math.min(w, d)) / 2
      beam([x, h + rise + 0.12, z], [x + s * (edge + 0.24), h + rise + 0.12, z], 0.14, brown)
      beam(
        [x + s * (edge - 0.25), h + rise + 0.13, z],
        [x + s * (edge + 0.43), h + rise + 0.49, z],
        0.09,
        brown,
      )
    }
  }
  function archedWindow(x) {
    const z = -38.85,
      r = 0.625,
      y = 9.68
    // Recess and plaster reveal around nine individually divided fanlights.
    const q = (t, r, d) => p(x + r * Math.cos(t), y + r * Math.sin(t), z + d)
    const pane = (t) => [0.5 + 0.5 * Math.cos(t), 0.85 + 0.15 * Math.sin(t)]
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 16,
        b = ((i + 1) * Math.PI) / 16
      tri('pasarGlass', 0xffffff, p(x, y, z), q(a, r, 0), q(b, r, 0), [0.5, 0.85, ...pane(a), ...pane(b)])
      quad('flat', 0x948574, q(a, r, 0), q(b, r, 0), q(b, r, 0.15), q(a, r, 0.15))
      bar(q(a, r, 0.15), q(b, r, 0.15), 0.046, 0xd9c6aa)
    }
    const bottom = 5.52
    quad(
      'pasarGlass',
      0xffffff,
      p(x - r, bottom, z),
      p(x + r, bottom, z),
      p(x + r, y, z),
      p(x - r, y, z),
      1,
      0.85,
    )
    for (const s of [-1, 1]) block(x + s * (r + 0.033), bottom, z + 0.08, 0.066, y - bottom, 0.17, 0x9c9285)
    block(x, bottom - 0.09, z + 0.09, 1.4, 0.1, 0.24, 0xada294)
  }
  function front() {
    // Original hall faces the clock. Leave the centre open at ground level.
    block(0, 4.02, -39.33, 22, 7.57, 0.79, plaster)
    block(0, 4.15, -39.31, 22.08, 1.13, 0.87, red)
    face(0, 4.18, -38.86, 9.9, 1.08, 0xffffff, 'pasarName')
    for (let i = -4; i <= 4; i++) archedWindow(i * 1.53)
    for (const s of [-1, 1]) {
      const x = s * 7.21
      block(x, 0, -39.33, 7.58, 4.07, 0.79, plaster)
      block(x, 0, -39.27, 7.58, 1.35, 0.82, stone)
      solid(x, -39.33, 7.58, 0.8)
      const door = s * 5.5
      block(door, 0, -38.84, 2.36, 3.21, 0.23, slate)
      for (let j = -5; j <= 5; j++) block(door + j * 0.195, 0.08, -38.71, 0.18, 3.08, 0.06, 0x6a8188)
      block(door, 3.8, -38.28, 3.68, 0.16, 1.64, brown)
      for (const a of [-1, 1])
        beam([door + a * 1.5, 3.06, -38.8], [door + a * 1.5, 3.81, -37.57], 0.046, slate)
      block(s * 8.92, 6.28, -38.86, 0.68, 2.5, 0.22, slate)
      for (const dy of [6.32, 6.88, 8.72]) block(s * 8.92, dy, -38.7, 0.76, 0.08, 0.12, 0x9c978f)
      for (let i = 0; i < 12; i++) {
        const vent = (t) => p(s * 8.92 + 0.38 * Math.cos(t), 9.69 + 0.38 * Math.sin(t), -38.86)
        bar(vent((i * tau) / 12), vent(((i + 1) * tau) / 12), 0.052, stone)
        bar(vent((i * tau) / 12), p(s * 8.92, 9.69, -38.86), 0.028, stone)
      }
      beam([s * 7.23, 0.1, -38.78], [s * 7.23, 11.6, -38.78], 0.06, 0x938475)
      block(s * 10.84, 0, -46, 0.34, 11.6, 13.62, plaster)
      solid(s * 10.84, -46, 0.34, 13.62)
      block(s * 10.84, 4.15, -46, 0.44, 1.13, 13.62, red)
      block(s * 10.84, 0, -46, 0.48, 1.35, 13.62, stone)
      for (let i = 0; i < 11; i++)
        beam([s * 10.92, 11.05, -39 - i * 1.26], [s * 12.55, 11.66, -39 - i * 1.26], 0.073, brown)
      for (let i = 0; i < 5; i++) {
        const u = s * 10.96,
          z = -41.2 - i * 2.28
        block(u, 6, z, 0.18, 4, 1.14, slate)
        block(u, 6, z, 0.22, 4, 0.043, 0xc0b8a5)
      }
    }
    for (let i = -15; i <= 15; i++) beam([i * 0.74, 11.07, -39], [i * 0.74, 11.7, -37.32], 0.068, brown)
    block(0, 11.44, -46, 22.3, 0.21, 14.1, brown)
    block(0, 6.5, -52.7, 22, 4.99, 0.3, plaster)
    roof(0, -46, 25.6, 17.5, 11.68, 6.16, 0x453839)
    for (let i = -2; i <= 2; i++) {
      const x = 1.65 * i
      if (!i) continue
      block(x, 0, -34, 0.21, 0.83, 0.21, teal)
      block(x, 0.68, -34, 0.24, 0.09, 0.24, brass)
      furniture.circle(...at(x, -34), 0.13, 0.86)
    }
  }
  function hall() {
    // Stepped wings follow the widening wedge between the two streets.
    for (const side of [-1, 1]) {
      for (const [x, z, w, d] of [
        [15.8, -66, 10, 35],
        [25.5, -72, 9.4, 22],
        [33, -74, 5.6, 13],
      ]) {
        const edge = z + d / 2
        block(x * side, 0, z, w, 7.2, d, plaster)
        solid(x * side, z, w, d)
        block(x * side, 4.2, edge, w, 2.58, 0.13, shadow)
        block(x * side, 3.37, edge, w, 0.85, 0.29, red)
        block(x * side, 0, edge, w, 1.17, 0.23, stone)
        for (let i = -1; i <= 1; i++) {
          const u = (x + i * w * 0.29) * side
          block(u, 0, edge + 0.21, w * 0.255, 3.31, 0.2, slate)
          for (let j = 1; j < 13; j++) block(u, j * 0.25, edge + 0.36, w * 0.255, 0.035, 0.09, 0x999185)
          block(u, 5, edge + 0.16, 0.1, 2.24, 0.14, brown)
        }
        roof(x * side, z, w + 2, d + 2.9, 7.2, 3.86)
      }
      block(side * 10.8, 0, -72, 0.41, 6.53, 40, 0xc3a67f)
      solid(side * 10.8, -72, 0.41, 40)
    }
    block(0, 0, -92, 22, 6.6, 1, plaster)
    solid(0, -92, 22, 1)
    roof(0, -72, 23.67, 43, 6.54, 4.2)
    for (let z = -49; z >= -91; z -= 6) {
      beam([-10.8, 5.8, z], [10.8, 5.8, z], 0.138, brown)
      for (const side of [-1, 1]) {
        beam([0, 9.8, z], [10.8 * side, 5.8, z], 0.126, brown)
        beam([0, 5.84, z], [5.4 * side, 7.71, z], 0.097, brown)
        beam([5.4 * side, 5.84, z], [5.4 * side, 7.71, z], 0.076, brown)
        beam([side * 5.4, 0, z], [side * 5.4, 5.91, z], 0.144, teal)
        solid(side * 5.4, z, 0.35, 0.35)
      }
    }
    ground(0, -63, 21.8, 58, 0.019, 0xc8b698, 'pavers')
  }
  function tugu() {
    // A continuous asphalt apron closes hairline gaps at the outer bends.
    const rim = (n, r, y) => p(Math.cos((n * tau) / 96) * r, y, Math.sin((n * tau) / 96) * r)
    for (let j = 0; j < 96; j++) {
      const band = (m, c, r, w, y) =>
        quad(m, c, rim(j, r, y), rim(j + 1, r, y), rim(j + 1, r + w, y), rim(j, r + w, y), r * 0.011, w / 9)
      band('asphalt', 0x898e94, 8.5, 12.18, 0.013)
      band('flat', 0xf6ebdb, 9.11, 0.15, 0.027)
      if (j % 6 < 3) band('flat', 0xf3e9bf, 14.83, 0.11, 0.026)
      for (const r of [4.22, 6.96]) {
        // Low clipped hedges with a continuous top on the traffic island.
        const crown = (i, side) => rim(i, r + side * 0.33, 0.56 + 0.035 * Math.sin(i * 2.7))
        for (const s of [-1, 1])
          quad(
            'flat',
            0x587632,
            rim(j, r + s * 0.49, 0.19),
            rim(j + 1, r + s * 0.49, 0.19),
            crown(j + 1, s),
            crown(j, s),
          )
        quad('flat', 0x839637, crown(j, -1), crown(j + 1, -1), crown(j + 1, 1), crown(j, 1))
      }
    }
    // Inscribed island leaves the full mapped ring clear.
    for (let j = 0; j < 56; j++) {
      const q = (i, r, y) => p(r * Math.cos((i * tau) / 56), y, r * Math.sin((i * tau) / 56))
      tri('flat', 0x99a25b, p(0, 0.19, 0), q(j, 8.54, 0.19), q(j + 1, 8.54, 0.19))
      quad(
        'flat',
        j % 2 ? 0xf5f1df : 0x3a3934,
        q(j, 8.68, 0),
        q(j + 1, 8.68, 0),
        q(j + 1, 8.68, 0.24),
        q(j, 8.68, 0.24),
      )
      quad('flat', 0xc9bba5, q(j, 8.68, 0.24), q(j + 1, 8.68, 0.24), q(j + 1, 8.41, 0.24), q(j, 8.41, 0.24))
    }
    furniture.circle(...at(0, 0), 8.68, 0.25)
    for (const [y, w, h, c] of [
      [0, 5, 0.62, stone],
      [0.62, 4.2, 0.6, plaster],
      [1.22, 3.6, 0.35, stone],
      [1.57, 2.4, 1.38, plaster],
      [2.95, 2.53, 0.17, stone],
      [3.12, 1.72, 4.35, plaster],
      [7.47, 2.31, 0.25, stone],
      [7.72, 2.11, 2.32, plaster],
      [10.04, 2.52, 0.23, stone],
      [10.27, 2, 0.3, plaster],
      [10.57, 1.4, 0.23, plaster],
      [10.8, 0.86, 0.25, stone],
    ])
      block(0, y, 0, w, h, w, c)
    solid(0, 0, 5, 5)
    for (let i = 0; i < 4; i++) {
      const s = Math.sin((i * tau) / 4),
        c = Math.cos((i * tau) / 4)
      const q = (u, y, z) => p(c * u + s * z, y, c * z - s * u)
      quad(
        'pasarDial',
        0xffffff,
        q(-0.9, 7.94, 1.065),
        q(0.9, 7.94, 1.065),
        q(0.9, 9.74, 1.065),
        q(-0.9, 9.74, 1.065),
      )
      for (const d of [-1, 1]) bar(q(d * 0.62, 3.18, 0.89), q(d * 0.62, 7.43, 0.89), 0.075, 0xad9c83)
      for (let j = -1; j <= 1; j++) bar(q(j * 0.23, 3.72, 0.87), q(j * 0.23, 7.18, 0.87), 0.05, stone)
    }
    beam([0, 11, 0], [0, 12.35, 0], 0.09, brass)
    block(0, 11.12, 0, 0.54, 0.36, 0.54, brass)
  }
  ground(0, -34, 29, 26, -0.004, 0xffefd9, 'pavers')
  front()
  hall()
  tugu()
  plaza(kit, local, roof)
  interior(kit, local)
}
