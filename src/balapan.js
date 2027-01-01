import { balapanPoint as at, balapanAxis } from './map.mjs'
import { stationKit } from './station-kit'

const ivory = 0xf9f4e5,
  silver = 0xb2bdc0,
  slate = 0x38474b,
  steel = 0x6b8184,
  glass = 0x28404b,
  yellow = 0xffc028
const [a, b] = balapanAxis

export function balapan(north, kit) {
  const { quad, bar, strip, mat, texture, tree, flag, parked, furniture, fill, edges, along } = kit
  const { point, beam, face, ground, block, solid, sign } = stationKit(at, a, b, kit)
  const obstacle = (x, z, w, d, h) => furniture.rectangle(...at(x, z), a, b, w / 2, d / 2, h)
  const building = (x, z, w, d, h, col) => {
    block(x, 0, z, w, h, d, col)
    solid(x, z, w, d)
  }
  const roof = (x, z, w, d, y, rise, ridge, m, color) => {
    // Hip roof, with a continuous ridge and four raised corner seams.
    block(x, y - 0.16, z, w, 0.16, d, slate)
    const corner = (i, j) => point(x + (i * w) / 2, y, z + (j * d) / 2)
    const tip = (i) => point(x + (i * ridge) / 2, y + rise, z)
    for (const i of [-1, 1]) {
      const v = Math.hypot(d / 2, rise) / 2
      const p = corner(-1, i),
        q = corner(1, i)
      kit.tri(m, color, p, q, tip(1), [-w / 4, 0, w / 4, 0, ridge / 4, v])
      kit.tri(m, color, tip(1), tip(-1), p, [ridge / 4, v, -ridge / 4, v, -w / 4, 0])
      kit.tri(m, color, corner(i, -1), corner(i, 1), tip(i), [-d / 4, 0, d / 4, 0, 0, v])
      for (const j of [-1, 1]) bar(corner(i, j), tip(i), 0.079, color)
    }
    if (ridge) bar(tip(-1), tip(1), 0.095, color)
  }
  const column = (x, z, h) => {
    block(x, 0, z, 0.55, h, 0.55, ivory)
    for (const [y, w, height, c] of [
      [0, 0.85, 0.32, steel],
      [0.32, 0.7, 0.7, silver],
      [1.02, 0.76, 0.1, ivory],
      [h - 0.46, 0.71, 0.2, silver],
      [h - 0.26, 0.94, 0.26, ivory],
    ])
      block(x, y, z, w, height, w, c)
    solid(x, z, 0.75, 0.75)
  }
  mat(
    'sloZinc',
    texture(
      128,
      128,
      (c) => {
        for (let i = 0; i < 128; i++) {
          const v = 192 + Math.round(22 * Math.sin((i * Math.PI) / 8))
          c.fillStyle = 'rgb(' + v + ',' + (v + 5) + ',' + (v + 5) + ')'
          c.fillRect(i, 0, 1, 128)
        }
        c.fillStyle = '#71807c'
        c.fillRect(0, 0, 128, 3)
      },
      true,
    ),
  )
  mat(
    'sloName',
    texture(1536, 192, (c) => {
      c.fillStyle = '#1b3152'
      c.fillRect(0, 0, 1536, 192)
      c.fillStyle = '#f5faff'
      c.font = 'bold italic 169px Arial'
      c.fillText('KAI', 22, 155, 286)
      c.fillStyle = '#ff792a'
      c.beginPath()
      c.moveTo(112, 177)
      c.lineTo(253, 21)
      c.lineTo(306, 21)
      c.lineTo(158, 177)
      c.fill()
      c.fillStyle = '#ffffff'
      c.font = 'bold 162px Arial'
      c.fillText('Solo Balapan', 343, 150, 1160)
    }),
  )
  sign('sloTicket', 'LOKET   •   TIKET', '#192f53', '#ffffff', 111)
  sign('sloGate', '↑    Keberangkatan', '#193454', '#ffffff', 96)
  sign('sloJpo', 'Tirtonadi    →', '#123153', '#ffffff', 114)
  sign('sloSign', 'Solo Balapan    +93 m', '#f4f4ee', '#16335a', 115)
  sign('sloAir', 'KA Bandara   ✈', '#14365a', '#ffffff', 122)
  sign('sloExit', 'Keluar   ↑', '#fabb21', '#162f4a', 120)
  sign('sloMarket', 'PASAR AYU BALAPAN', '#275947', '#ffea9a', 115)
  // Ground levels preserve the walkable plane shared with the city.
  fill(north.yard.slice(0, -1), -0.021, 0x969a80)
  fill(north.depot.slice(0, -1), -0.018, 0x867d70)
  for (const path of north.rivers)
    edges(path, (x, z, u, v, l) => {
      strip(x, z, u, v, -1, 0, l + 2, 10, -0.017, 0x657750)
      strip(x, z, u, v, -1, 0, l + 2, 7, -0.012, 0x517975)
    })
  ground(10, 12, 134, 22, 0.016, 0x929396, 'asphalt')
  ground(0, -10, 62, 24, 0.023, 0xe4dac6, 'pavers')
  ground(0, 4, 10, 8, 0.024, 0xe6ccc0, 'pavers')
  ground(-16, 1.3, 22, 1.3, 0.03, 0xad5643)
  // The outline steps back in three bays at its western end. Keep the axis
  // through the portico, hall, and ticket barriers open to the first platform.
  building(-14, -13, 18, 23.9, 5, 0xe7decb)
  building(7.85, -12.6, 7.7, 25.2, 5.2, ivory)
  building(-27.3, -16.6, 8.5, 16.8, 4.9, ivory)
  building(-36.4, -21.4, 10, 7.6, 4.9, ivory)
  building(13.3, -20, 3.1, 10, 5.2, ivory)
  building(-51, 1, 21, 10, 4.1, ivory)
  roof(-51, 1, 23, 12, 4.4, 3, 10, 'staTiles', 0xf5d4b1)
  for (let x = -60; x < -41; x += 3) face(x, 1, 6.02, 2, 2.1, glass)
  face(-51, 2.7, 6.06, 6, 1.1, 0xffffff, 'sloTicket')
  block(-6, 4.95, -12.8, 36, 1, 25, ivory)
  // Three projecting eaves with deep, dark ventilation bands.
  for (let i = 0; i < 3; i++) {
    const w = 39 - 3 * i,
      d = 29 - 3 * i,
      y = 6.25 + i * 1.38
    if (i < 2) block(-6, y, -13, w - 4, 1.4, d - 4, slate)
    roof(-6, -13, w, d, y, i === 2 ? 5 : 3, 9, 'sloZinc', 0x96aaa4)
    block(-6, y - 0.24, -13, w + 0.16, 0.12, d + 0.16, silver)
    if (i < 2)
      for (let x = -21 + i * 2; x <= 9 - i * 2; x += 2) block(x, y, 0.5 - i * 1.5, 0.12, 1.3, 0.16, steel)
  }
  beam([-6, 13.9, -13], [-6, 16.1, -13], 0.085, 0xba924a)
  for (const y of [14.15, 14.42, 14.75])
    block(-6, y, -13, 0.6 - (y - 14) * 0.4, 0.15, 0.6 - (y - 14) * 0.4, 0xc6a363)
  roof(-31, -16.6, 18, 19, 5, 3, 0, 'staTiles', 0xce9975)
  for (const x of [-21, -17, -13, -9, -5.6, 5, 10.8]) {
    column(x, 1.1, 4.35)
    if (x < -6 || x > 5) {
      const u = x > 5 ? 7.9 : x + 1.8,
        z = x > 5 ? 0.03 : -0.98
      face(u, 0.66, z, 3.28, 3, glass)
      for (const dx of [-1.55, 0, 1.55]) block(u + dx, 0.66, z + 0.04, 0.065, 3, 0.09, steel)
      face(u, 2.88, z + 0.06, 3.2, 0.09, silver)
    }
  }
  block(-6, 4.3, 0.3, 36, 0.62, 3.6, ivory)
  face(-13.4, 2.05, -0.83, 7, 0.93, 0xffffff, 'sloName')
  for (const x of [-4.05, 4.05]) for (const z of [2, 7.26]) column(x, z, 4.45)
  block(0, 4.38, 4, 9.75, 0.42, 9, ivory)
  roof(0, 4, 10, 9.2, 5, 2.45, 0.8, 'staTiles', 0xffdeb6)
  block(0, 4.79, 8.62, 9.64, 0.2, 0.24, ivory)
  face(0, 4.9, 8.77, 9.3, 1.23, 0xffffff, 'sloName')
  face(0, 3.45, 1.9, 4.8, 0.77, 0xffffff, 'sloGate')
  face(8, 3.54, 2.13, 4.2, 0.75, 0xffffff, 'sloJpo')
  for (const s of [-1, 1]) {
    for (let z = -2; z >= -23; z -= 4) {
      block(3.91 * s, 0, z, 0.28, 4.97, 0.4, silver)
      block(3.35 * s, 4.86, z, 0.32, 0.12, 2.6, 0xfff4bf)
      block(3.96 * s, 0.2, z, 0.12, 0.68, 4, 0x8b7562)
    }
    for (const x of [1.3, 2.9]) {
      block(x * s, 0, -16, 0.32, 1, 1.45, steel)
      block(x * s, 1, -16, 0.36, 0.1, 1.5, glass)
      block(x * s, 1.12, -15.5, 0.2, 0.03, 0.26, 0x67ffa1)
      obstacle(x * s, -16, 0.36, 1.5, 1.2)
    }
  }
  for (const x of [-1.95, 1.95]) ground(x, -12, 0.2, 38, 0.039, yellow)
  face(0, 3.05, -15, 4.7, 0.88, 0xffffff, 'sloGate')
  face(0, 3.12, -24.8, 4, 0.72, 0xffffff, 'sloSign')
  face(0, 3.05, -16.12, -4.7, 0.88, 0xffffff, 'sloExit')
  for (const x of [-30, -19, -10, 9]) face(x, 2.36, -25.3, -5.3, 0.94, 0xffffff, 'sloSign')
  // Drop-off islands, street lamps and the motorcycle parking bays.
  for (const s of [-1, 1]) {
    ground(14.9 * s, 5.8, 19.6, 1.75, 0.049, 0x69874e)
    for (let i = 0; i < 20; i++)
      block((5.5 + i) * s, 0.04, 6.72, 0.997, 0.22, 0.29, i % 2 ? yellow : 0x232523)
    for (const x of [5.6, 12.4, 21]) {
      block(x * s, 0.07, 5.8, 1.15, 0.53, 1, 0xb2afa0)
      tree(...at(x * s, 5.8), 3.2, 2.2)
    }
    for (const x of [9, 23]) {
      beam([x * s, 0, 6], [x * s, 6.1, 6], 0.093, slate)
      block(x * s, 6.08, 6, 1, 0.14, 0.84, silver)
      obstacle(x * s, 6, 0.2, 0.2, 6)
    }
    flag(...at(6.5 * s, 2.7), a, b)
    for (let i = 0; i < 12; i++) {
      const x = s * (10 + 1.04 * i)
      parked(...at(x, 15), a, b, 1.28, [0xa02825, slate, 0x243d64, ivory][i % 4])
      ground(x, 15, 0.055, 3, 0.033, ivory)
    }
    for (const x of [7, 17, 28]) tree(...at(s * x, 22), 9 + (x % 4), 7, true)
    for (let i = 0; i < 12; i++) ground(s * (4 + i * 3), 11.7, 1.6, 0.105, 0.038, yellow)
  }
  for (let i = -5; i <= 5; i++) ground(i * 0.6, 10, 0.33, 3.2, 0.034, ivory)
  railway()
  function railway() {
    for (const path of north.rails)
      edges(path, (x, z, u, v, l) => {
        for (let t = 0; t < l; t += 60) {
          const len = Math.min(l - t, 60)
          strip(x, z, u, v, t - 0.03, 0, len + 0.06, 3.06, 0.025, 0xffffff, 'staBallast')
          for (let i = 0; i < len; i += 0.77) strip(x, z, u, v, t + i, 0, 0.2, 1.95, 0.032, 0x918778)
          for (const s of [-0.565, 0.565]) {
            strip(x, z, u, v, t, s, len, 0.185, 0.039, 0x4c372d)
            strip(x, z, u, v, t, s, len, 0.073, 0.047, 0xc6c5bf)
          }
        }
      })
  }
}
