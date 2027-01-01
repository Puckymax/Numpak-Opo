import { FrontSide } from 'three'
import { balapanPoint as at, balapanAxis, balapanLocal } from './map.mjs'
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
  // Block walls wind inward. Cast the inner face to avoid self-shadow stripes on sunlit columns.
  mat('sloWall', null, { shadowSide: FrontSide })
  const { point, beam, face, ground, block, solid, sign } = stationKit(at, a, b, kit, 'sloWall')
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
  mat('sloLand')
  fill(north.yard.slice(0, -1), -0.021, 0x969a80, 'sloLand')
  fill(north.depot.slice(0, -1), -0.018, 0x867d70, 'sloLand')
  for (const path of north.rivers)
    edges(path, (x, z, u, v, l) => {
      strip(x, z, u, v, -1, 0, l + 2, 10, -0.017, 0x657750)
      strip(x, z, u, v, -1, 0, l + 2, 7, -0.012, 0x517975)
    })
  ground(10, 14, 134, 26, 0.016, 0x929396, 'asphalt')
  mat(
    'sloFloor',
    texture(
      256,
      256,
      (c) => {
        c.fillStyle = '#acaca5'
        c.fillRect(0, 0, 256, 256)
        c.fillStyle = '#edeae2'
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(i * 64, j * 64, 63, 63)
      },
      true,
    ),
  )
  for (let i = 0; i < 9; i++)
    for (let j = -2; j <= 1; j++) {
      const x = j * 2,
        z = -24 + i * 3
      quad(
        'sloFloor',
        0xffffff,
        point(x, 0.031, z + 3),
        point(x + 2, 0.031, z + 3),
        point(x + 2, 0.031, z),
        point(x, 0.031, z),
        1,
        1.5,
      )
    }
  ground(0, -24.5, 10, 1.2, 0.032, ivory)
  for (const s of [-1, 1])
    for (const z of [-6, -11, -20]) {
      block(3.85 * s, 1, z, 0.16, 2, 2.5, 0x785439)
      block(3.75 * s, 1.12, z, 0.09, 1.72, 2.31, glass)
      block(3.51 * s, 1.08, z, 0.67, 0.13, 2.74, steel)
      for (const j of [-1, 1]) block(3.68 * s, 1.1, z + j * 0.58, 0.08, 1.78, 0.07, silver)
    }
  for (const x of [-18, -8, 8, 18]) {
      for (const s of [-1, 1]) block(x + s * 1.45, 0, -36.1, .09, .5, .69, steel)
      block(x, 0.46, -36.1, 3.45, 0.12, 0.63, silver)
      block(x, 0.53, -36.36, 3.45, 0.52, 0.09, steel)
      obstacle(x, -36.1, 3.45, 0.68, 1.12)
    }
  ground(0, 4, 10, 8, 0.024, 0xe6ccc0, 'pavers')
  ground(-16, 1.3, 22, 1.3, 0.03, 0xad5643)
  // The outline steps back in three bays at its western end. Keep the axis
  // through the portico, hall, and ticket barriers open to the first platform.
  building(-14, -12.35, 18, 22.6, 5, 0xe7decb)
  building(7.85, -11.825, 7.7, 23.65, 5.2, ivory)
  building(-27.3, -15.925, 8.5, 15.45, 4.9, ivory)
  building(-36.4, -20.625, 10, 6.05, 4.9, ivory)
  building(13.3, -19.325, 3.1, 8.65, 5.2, ivory)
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
    block(-6, y - 0.28, -13, w + 0.16, 0.11, d + 0.16, silver)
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
  face(-13.4, 3.52, 2.14, 6, 0.76, 0xffffff, 'sloName')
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
  for (const x of [-1.85, 1.85])
    for (const z of [-15, -16.12, -24.8, 1.9]) beam([x, 3.8, z], [x, 4.95, z], 0.025, slate)
  for (const x of [-1.95, 1.95]) ground(x, -12, 0.2, 38, 0.039, yellow)
  face(0, 3.05, -15, 4.7, 0.88, 0xffffff, 'sloGate')
  face(0, 3.12, -24.8, 4, 0.72, 0xffffff, 'sloSign')
  face(0, 3.05, -16.12, -4.7, 0.88, 0xffffff, 'sloExit')
  for (const x of [-35,-27,-19,-11,8]) {
    face(x, 2.48, -23.72, -5.3, .94, 0xffffff, 'sloSign')
    face(x, .48, -23.72, -6.6, 1.65, glass)
    for (let u=-3;u<=3;u++) block(x+u,.48,-23.76,.056,1.65,.08,silver)
  }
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
    for (const x of [7, 17, 25]) tree(...at(s * x, 22), 9 + (x % 4), 7, true)
    for (let i = 0; i < 12; i++) ground(s * (4 + i * 3), 11.7, 1.6, 0.105, 0.038, yellow)
  }
  for (let i = -5; i <= 5; i++) ground(i * 0.6, 10, 0.33, 3.2, 0.034, ivory)
  railway()
  // Match the OSM platform ends while setting the edges back from rail centres.
  // Some source polygons overlap the tracks, especially the airport island.
  const clearances = {
    1: [-25.1, 2.6],
    '1;2': [-29.86, 0.95],
    '2;3': [-36, 4.65],
    '3;4': [-42.92, 1.55],
    4: [-49.85, 5.5],
    5: [-71.85, 3.2],
    '5;6': [-77.8, 2.05],
    '6;7': [-82.9, 1.55],
    '7;8': [-90.3, 6.6],
  }
  for (const [ref, outline] of north.platforms) {
    const xs = outline.map(([u, v]) => balapanLocal(u, v)[0])
    const start = Math.min(...xs),
      end = Math.max(...xs)
    const [z, d] = clearances[ref]
    for (let x = start; x < end; x += 48) {
      const w = Math.min(end - x, 48)
      ground(x + w / 2, z, w, d, 0.051, 0xe3e1d9, 'pavers')
      for (const s of [-1, 1]) {
        ground(x + w / 2, z + s * (d / 2 - 0.09), w, 0.145, 0.058, yellow)
        if (d > 2.5) ground(x + w / 2, z + s * (d / 2 - 0.38), w, 0.12, 0.059, ivory)
      }
    }
  }
  function canopy(start, end, z, d, y, columns) {
    // Twin sloping sheets, riveted posts, triangular bracing and a raised ridge.
    for (let x = start; x < end; x += 12) {
      const w = Math.min(end - x, 12)
      for (const s of [-1, 1]) {
        const row = (i, j) => point(x + i * w, y + j * d * 0.105, z + s * (1 - j) * d * 0.5)
        quad('sloZinc', 0x9ca9ab, row(0, 0), row(1, 0), row(1, 1), row(0, 1), w / 1.6, d / 6)
        beam([x, y, z + (s * d) / 2], [x + w, y, z + (s * d) / 2], 0.11, steel)
        beam([x, y, z + (s * d) / 2], [x, y + d * 0.105, z], 0.11, steel)
        for (let i = 0; i < 4; i++) {
          const dx = ((i * d) / 8) * s
          beam([x, y, z + dx], [x, y + d * 0.105 * (1 - i / 4), z + dx + (s * d) / 8], 0.046, steel)
        }
      }
      beam([x, y, z - d / 2], [x, y, z + d / 2], 0.122, steel)
      for (const v of columns) {
        if (v === -24.7 && x >= -41 && x <= 15) continue
        block(x, 0, v, 0.22, y, 0.22, steel)
        block(x, 0, v, 0.42, 0.82, 0.42, slate)
        obstacle(x, v, 0.42, 0.42, y)
        for (const s of [-1, 1]) beam([x, y - 1.55, v], [x, y, v + s * 1.82], 0.073, steel)
      }
      block(x + w / 2, y - 0.18, z, 0.04, 0.09, 2.1, ivory)
    }
  }
  canopy(-156, 97, -29.8, 12.4, 6.55, [-24.7])
  canopy(-156, 97, -41.6, 11.2, 6.55, [-36])
  canopy(-62, 92, -51.1, 7.8, 6.5, [-49.7])
  canopy(-21, 92, -58.7, 7.4, 6.5, [-58.7])
  canopy(-31, 133, -90.3, 9, 6, [-90.3])
  building(48.6, -66.7, 91.8, 6.3, 4.65, silver)
  for (let x = 5; x < 94; x += 3) {
    face(x, 0.34, -63.51, 2.86, 3.72, glass)
    face(x, 2.82, -63.48, 2.88, 0.07, ivory)
    face(x, 0.36, -69.89, 2.86, 3.6, glass)
  }
  block(48.6, 4.65, -66.7, 93, 0.29, 8, slate)
  for (const x of [15, 48, 81]) face(x, 3.23, -63.4, 6, 1, 0xffffff, 'sloAir')
  canopy(-72, 97, -81.5, 17.6, 6.4, [-77.8])
  for (const [i, z] of [-25.5, -33.9, -38, -43, -72.5, -77.9, -83, -89].entries()) {
    const name = 'sloTrack' + i
    sign(name, 'Jalur   ' + (i + 1), '#143153', '#ffffff', 135)
    for (const x of [-18, 30, 78]) {
      const h = i < 4 ? 6.5 : i === 7 ? 6 : 6.47
      for (const dx of [-1.2, 1.2]) beam([x + dx, 4.36, z], [x + dx, h, z], 0.03, slate)
      block(x, 3.74, z, 3.5, 0.64, 0.12, slate)
      for (const s of [-1, 1]) face(x, 3.76, z + 0.07 * s, s * 3.45, 0.61, 0xffffff, name)
    }
  }
  for (const x of [-118, -72, -24, 24, 72, 112]) {
    for (const z of [-21.8, -53.8, -69.9, -98]) {
      // Keep the station building and flight hall clear.
      if ((z === -21.8 && x > -42 && x < 16) || (z === -69.9 && x > 0 && x < 95)) continue
      block(x, 0, z, 0.24, 8.8, 0.24, steel)
      obstacle(x, z, 0.3, 0.3, 8.8)
    }
    for (const [z, d] of [
      [-37.8, 32],
      [-84, 28],
    ]) {
      beam([x, 8.5, z - d / 2], [x, 8.5, z + d / 2], 0.1, slate)
      beam([x, 8.85, z - d / 2], [x, 8.85, z + d / 2], 0.08, slate)
    }
  }
  for (const z of [-28, -31.9, -40.5, -45.2, -75.1, -80.3, -85.3, -95.4]) {
    for (let x = -118; x < 112; x += 48) {
      const u = Math.min(112, x + 48)
      beam([x, 5.75, z], [u, 5.75, z], 0.022, slate)
      beam([x, 5.75, z], [x, 8.6, z], 0.033, slate)
      beam([x, 6.26, z], [u, 6.26, z], 0.016, slate)
    }
  }
  // Enclosed Tirtonadi skybridge. Continuous deck above the traction wires.
  const nearLine = (p, paths, r) => {
    for (const path of paths)
      for (let i = 1; i < path.length; i++) {
        const [u, v] = path[i - 1],
          dx = path[i][0] - u,
          dz = path[i][1] - v
        const t = Math.max(0, Math.min(1, ((p[0] - u) * dx + (p[1] - v) * dz) / (dx * dx + dz * dz || 1)))
        if (Math.hypot(p[0] - u - t * dx, p[1] - v - t * dz) < r) return true
      }
    return false
  }
  const streets = north.roads.map((r) => r[2])
  edges(north.bridge, (x, z, u, v, l) => {
    const p = (t, h, w = 0) => {
      const [X, Z] = along(x, z, u, v, t, w)
      return [X, h, Z]
    }
    strip(x, z, u, v, -0.6, 0, l + 1.2, 4, 9.85, steel)
    strip(x, z, u, v, -0.6, 0, l + 1.2, 4.3, 13.55, 0xa8afb1, 'roof')
    for (const s of [-2, 2]) {
      for (const [y, h, c] of [
        [9.85, 1.44, silver],
        [11.29, 1.99, 0x4c6a78],
        [13.28, 0.27, ivory],
      ])
        quad('flat', c, p(-0.35, y, s), p(l + 0.35, y, s), p(l + 0.35, y + h, s), p(-0.35, y + h, s))
      for (const h of [10.34, 10.56, 10.78, 11, 11.22])
        bar(p(0, h, s * 1.01), p(l, h, s * 1.01), 0.038, steel)
      for (let i = 0; i < l; i += 3) {
        bar(p(i, 10.1, s), p(i, 13.48, s), 0.094, ivory)
        if (i % 9 === 0 && i + 3 <= l) bar(p(i, 11.25, s), p(i + 3, 13.4, s), 0.085, silver)
      }
    }
    for (let i = 0; i < l; i += 18) {
      const q = along(x, z, u, v, i, 0)
      if (nearLine(q, north.rails, 2.4) || nearLine(q, streets, 6)) continue
      bar(p(i, 0), p(i, 10), 0.74, silver)
      bar(p(i, 9.6, -2.1), p(i, 9.6, 2.1), 0.38, steel)
      furniture.circle(...q, 0.74, 10)
    }
  })
  building(13.7, -13.25, 4.9, 5.2, 13.75, steel)
  for (let y = 1; y < 13; y += 3) face(13.7, y, -10.63, 3.6, 2.56, glass)
  face(13.7, 3.5, -10.6, 3.8, 0.79, 0xffffff, 'sloJpo')
  // Match the trapezoidal roadside frontage of Pasar Ayu.
  const market = north.market.slice(0, -1)
  fill(market, 5.7, 0x954627)
  edges(north.market, (x, z, u, v, l) => {
    const p = (t, y, s = 0) => {
      const [X, Z] = along(x, z, u, v, t, s)
      return [X, y, Z]
    }
    quad('b2', ivory, p(0, 0), p(l, 0), p(l, 5.7), p(0, 5.7), Math.ceil(l / 5), 1)
    if (l > 45 && u > 0) {
      quad('sloMarket', 0xffffff, p(13, 3.6, 0.1), p(31, 3.6, 0.1), p(31, 5.45, 0.1), p(13, 5.45, 0.1))
      for (let i = 0; i < l - 3; i += 4)
        quad(
          'roof',
          i % 8 ? 0xcd6635 : 0x437980,
          p(i, 2.6, 1.3),
          p(i + 4, 2.6, 1.3),
          p(i + 4, 3.5),
          p(i, 3.5),
        )
    }
  })
  kit.colliders.push({ p: market, x: 257, u: 318.8, z: -1437, v: -1403.3 })
  // Static electric commuter consist on track 3. Use the actual straight edge,
  // whose bearing differs slightly from the facade and platform grid.
  const railStart = [-6.8, -1429],
    railEnd = [251.9, -1481.7]
  const dx = railEnd[0] - railStart[0],
    dz = railEnd[1] - railStart[1],
    len = Math.hypot(dx, dz)
  const railPoint = (t, w) => along(...railStart, dx / len, dz / len, t, w)
  const coach = stationKit(railPoint, dx / len, dz / len, kit, 'sloWall')
  const red = 0xc32a26,
    black = 0x212930
  sign('sloTrain', 'KOMUTER', '#241d1b', '#ffaa3c', 127)
  for (let i = 0; i < 8; i++) {
    const t = 54 + i * 20
    coach.solid(t, 0, 19.8, 2.96)
    coach.block(t, 0.83, 0, 19.72, 2.82, 2.91, 0xd2d6d3)
    coach.block(t, 3.65, 0, 19.68, 0.22, 2.62, steel)
    coach.block(t, 0.44, 0, 18.85, 0.45, 2.43, black)
    for (const s of [-1, 1]) {
      coach.block(t + 5 * s, 3.87, 0, 3.6, 0.33, 1.92, silver)
      coach.block(t + 7 * s, 0.22, 0, 3.1, 0.59, 2.32, slate)
      for (const u of [-1, 1])
        for (const j of [-1, 1]) {
          const x = t + 7 * s + u
          coach.beam([x, 0.41, j * 0.54], [x, 0.41, j * 0.82], 0.38, black)
        }
      const side = (x, h, w, d, c, offset = 0) => coach.face(t + x, h, s * (1.46 + offset), s * w, d, c)
      side(0, 1.27, 19.72, 0.26, red)
      side(0, 1.18, 19.72, 0.065, yellow)
      side(0, 3.32, 19.72, 0.13, red)
      for (const x of [-7.2, -2.4, 2.4, 7.2]) {
        side(x, 0.89, 1.51, 2.33, steel, 0.01)
        for (const j of [-1, 1]) {
          side(x + 0.37 * j, 0.94, 0.7, 2.23, ivory, 0.02)
          side(x + 0.37 * j, 1.83, 0.55, 1.03, glass, 0.03)
          side(x + 0.37 * j, 1.27, 0.68, 0.26, red, 0.03)
          const u = x + j * 1.61
          side(u, 1.77, 1.41, 1.26, black)
          side(u, 1.82, 1.32, 1.14, glass, 0.014)
          side(u, 2.61, 1.32, 0.04, silver, 0.022)
        }
      }
    }
    if (i % 2 === 1) {
      for (const j of [-0.46, 0.46]) {
        coach.beam([t - 1, 3.87, j], [t + 0.63, 4.8, j], 0.06, slate)
        coach.beam([t + 0.63, 4.8, j], [t - 0.67, 5.67, j], 0.06, slate)
      }
      coach.beam([t - 0.67, 5.67, -0.82], [t - 0.67, 5.67, 0.82], 0.065, black)
    }
    if (i < 7) coach.block(t + 10, 1.02, 0, 0.28, 2.41, 2.15, black)
    if (i === 0 || i === 7) {
      const s = i ? 1 : -1
      coach.block(t + s * 9.86, 1.04, 0, 0.09, 2.57, 2.89, red)
      coach.block(t + s * 9.93, 1.78, 0, 0.09, 1.72, 2.8, black)
      for (const j of [-1, 1]) {
        coach.block(t + s * 9.99, 1.99, j * 0.65, 0.05, 1.07, 1.17, glass)
        coach.block(t + s * 9.93, 1.34, j * 1.07, 0.1, 0.17, 0.32, ivory)
      }
      const cab = (x, h) => coach.point(t + s * 10.03, h, -s * x)
      quad('sloTrain', 0xffffff, cab(-0.76, 3.12), cab(0.76, 3.12), cab(0.76, 3.44), cab(-0.76, 3.44))
    }
  }
  // Heritage locomotive display on a plinth, inspired by the BB 200 monument.
  const ochre = 0xdfb45e,
    green = 0x214e40
  building(34, 21, 16, 3.8, 0.81, 0x594d46)
  for (const s of [-1, 1]) {
    block(34, 0.82, 21 + s * 0.56, 15, 0.1, 0.1, steel)
    for (const x of [28, 29.6, 38, 39.6]) {
      beam([x, 1.37, 21 + s * 0.6], [x, 1.37, 21 + s * 1.04], 0.51, black)
      beam([x, 1.37, 21 + s * 1.04], [x, 1.37, 21 + s * 1.12], 0.29, steel)
    }
    for (let i = 0; i < 7; i++)
      beam([30 + i * 1.7, 2, 21 + s * 1.32], [30 + i * 1.7, 3, 21 + s * 1.32], 0.033, ochre)
    beam([30, 3, 21 + s * 1.32], [40.5, 3, 21 + s * 1.32], 0.033, ochre)
  }
  block(34, 1.62, 21, 13.9, 0.43, 2.82, red)
  block(34.7, 2, 21, 11.4, 1.93, 1.86, green)
  block(34.7, 3.54, 21, 11.4, 0.48, 1.88, ochre)
  block(28.65, 2, 21, 3.36, 2.87, 2.68, ochre)
  block(28.65, 4.84, 21, 3.54, 0.16, 2.87, green)
  for (const s of [-1, 1]) {
    block(28.36, 3.54, 21 + s * 1.35, 1.83, 0.97, 0.055, glass)
    block(26.95, 3.54, 21 + s * 0.63, 0.085, 1, 1.07, glass)
    block(26.94, 2.32, 21 + s * 1.06, 0.09, 0.25, 0.25, ivory)
  }
  for (let x = 31; x < 40; x += 0.31) block(x, 2.43, 21, 0.066, 1.02, 1.94, black)
  sign('sloMono', 'B A L A P A N', '#403b37', '#fff8de', 156)
  face(34, 0.12, 22.94, 9, 0.68, 0xffffff, 'sloMono')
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
