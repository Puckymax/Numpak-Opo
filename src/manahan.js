import { sportsPark } from './manahan-park'
import { halfStraight, innerRadius, laneWidth } from './manahan-track.mjs'
import { stadiumPoint as at, stadiumAxis } from './map.mjs'
import { stationKit } from './station-kit'

const [a, b] = stadiumAxis
const white = 0xf8f4df, red = 0xb52328, steel = 0x34404a, concrete = 0xc5c2b9
const tau = Math.PI * 2

// One metre-based texture keeps all the field markings continuous across cells.
function turf(c) {
  c.scale(10, 10)
  c.translate(49, 91)
  c.fillStyle = '#457943'
  c.fillRect(-49, -91, 98, 182)
  const oval = (r) => {
    c.beginPath()
    c.arc(0, -halfStraight, r, Math.PI, tau)
    c.arc(0, halfStraight, r, 0, Math.PI)
    c.closePath()
  }
  oval(47)
  c.fillStyle = '#b94f3b'
  c.fill()
  c.strokeStyle = '#fff5dc'
  c.lineWidth = .07
  for (let i = 0; i <= 8; i++) {
    oval(innerRadius + i * laneWidth)
    c.stroke()
  }
  c.fillStyle = '#377e44'
  oval(innerRadius)
  c.fill()
  for (let j = -8; j < 8; j++) {
    c.fillStyle = j % 2 ? '#5c9a4c' : '#509248'
    c.fillRect(-36, j * 6.5625, 72, 6.563)
  }
  c.lineWidth = .14
  c.strokeRect(-34, -52.5, 68, 105)
  c.fillStyle = '#fffbea'
  c.fillRect(-34, -.07, 68, .14)
  const arc = (x, z, r, start = 0, end = tau) => {
    c.beginPath()
    c.arc(x, z, r, start, end)
    c.stroke()
  }
  arc(0, 0, 9.15)
  for (let i = 0; i < 2; i++) {
    c.strokeRect(-20.16, 36, 40.32, 16.5)
    c.strokeRect(-9.16, 47, 18.32, 5.5)
    arc(0, 41.5, 9.15, -2.495, -.647)
    arc(34, 52.5, 1, Math.PI, Math.PI * 1.5)
    arc(-34, 52.5, 1, -Math.PI / 2, 0)
    for (const z of [0, 41.5]) {
      arc(0, z, .19)
      c.fill()
    }
    for (const x of [-1, 1]) {
      c.fillRect(innerRadius * x, 38, 9.76 * x, .09)
      c.save()
      c.translate(41.38 * x, 39.5)
      c.rotate(x > 0 ? Math.PI : 0)
      c.font = 'bold 1px sans-serif'
      c.textAlign = 'center'
      for (let n = 1; n <= 8; n++) c.fillText(n, (4.5 - n) * laneWidth, .3)
      c.restore()
    }
    c.rotate(Math.PI)
  }
}

// A copper-coloured screen with a repeating four-petal kawung motif.
function screen(c) {
  c.fillStyle = '#482e27'
  c.fillRect(0, 0, 256, 512)
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 8; j++) {
      c.save()
      c.translate(i * 64, j * 64)
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2)
        c.beginPath()
        c.ellipse(16, 16, 22, 10, Math.PI / 4, 0, tau)
        c.fillStyle = (i + j) % 2 ? '#cf562d' : '#ed8c46'
        c.fill()
        c.strokeStyle = '#ffbf69'
        c.lineWidth = 2
        c.stroke()
        c.fillStyle = '#763220'
        c.fillRect(14, 14, 4, 4)
      }
      c.restore()
    }
}

export function manahan(kit) {
  const { mat, texture, quad, bar, furniture, colliders } = kit
  const { point, block, face, ground, solid, sign, beam } = stationKit(at, a, b, kit)
  mat('pitch', texture(980, 1820, turf))
  mat('kawung', texture(256, 512, screen))
  mat('seats', texture(256, 256, c => {
    c.fillStyle = '#414049'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 12; j++) {
        const x = i * 16, y = j * 21.34
        c.fillStyle = '#ddd9d3'
        c.fillRect(x + 1, y, 14, 17)
        c.fillStyle = 'white'
        c.fillRect(x + 1, y + 1, 14, 5)
      }
  }, true))
  ground(0, 0, 98, 182, .018, 0xffffff, 'pitch')
  // Goal frames, side stays and netting. Keep the track clear on both ends.
  mat('goalNet', texture(64, 64, c => {
    c.fillStyle = '#ffffff'
    for (let i = 0; i < 64; i += 8) {
      c.fillRect(i, 0, 1, 64)
      c.fillRect(0, i, 64, 1)
    }
  }, true), { alphaTest: .35 })
  sportsPark(kit)
  for (const side of [-1, 1]) {
    const z = side * 52.5, back = side * 54.6
    beam([-3.66, 2.44, z], [3.66, 2.44, z], .085, white)
    for (const x of [-3.66, 3.66]) {
      beam([x, 0, z], [x, 2.44, z], .085, white)
      beam([x, 0, back], [x, 2.44, z], .045, white)
      kit.tri('goalNet', white, point(x, 0, back), point(x, 2.44, z), point(x, 0, z), [0, 0, 2, 2, 2, 0])
    }
    quad('goalNet', white, point(-3.66, 0, back), point(3.66, 0, back),
      point(3.66, 2.44, z), point(-3.66, 2.44, z), 7, 3)
    furniture.rectangle(...at(0, (z + back) / 2), a, b, 3.72, 1.08, 2.53)
  }

  // Each section follows the oval, from pitch barrier to the cantilevered roof.
  // Leave two bays open behind the south goal for a walkable entrance.
  const sections = 96
  for (let i = 0; i < sections; i++) {
    const tunnel = i === 0 || i === sections - 1
    const ring = (j, r, y, rise = 0) => {
      const t = tau * j / sections
      return point(r * Math.sin(t) * (1 + .32 * Math.cos(t) ** 2), y + rise * Math.sin(t) ** 2, (r + 37) * Math.cos(t))
    }
    const band = (lower, upper, color, m = 'flat', repeat = 1) =>
      quad(m, color, ring(i, ...lower), ring(i + 1, ...lower),
        ring(i + 1, ...upper), ring(i, ...upper), repeat, 1)
    const rim = (r, y, color, radius = .11, rise = 0) =>
      bar(ring(i, r, y, rise), ring(i + 1, r, y, rise), radius, color)
    if (!tunnel) {
      band([53, 0], [53, 1.55], steel)
      band([53, 1.55], [65, 7.35], i % 8 === 2 ? concrete : 0xed3731, 'seats')
      band([65, 7.35], [76, 7.35], concrete)
      band([76, 0], [76, 7.35], concrete)
      band([76.1, .1], [76.1, 4.05], i % 3 ? 0x34485a : 0x8e272b)
      rim(53, 1.54, white)
      const p = [[i, 53], [i + 1, 53], [i + 1, 76], [i, 76]].map(([j, r]) => {
        const [x, , z] = ring(j, r, 0)
        return [x, z]
      })
      const xs = p.map(q => q[0]), zs = p.map(q => q[1])
      colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
    } else {
      band([65, 7.35], [76, 7.35], steel)
      const j = i === 0 ? 1 : sections - 1
      quad('flat', red, ring(j, 53, 0), ring(j, 76, 0), ring(j, 76, 7.35), ring(j, 53, 7.35))
    }
    band([65, 7.35], [65, 8.7], steel)
    band([65, 8.7], [78, 16.3, 2], i % 8 === 2 ? concrete :
      [0xd42527, 0xf5b530, 0x3d88b2, 0x278858][Math.floor((i + 12) / 24) % 4], 'seats')
    band([78, 16.3, 2], [78, 20, 2], steel)
    band([76, 7.35], [81, 7.35], steel)
    band([81, 7.35], [84, 20, 2], 0xffffff, 'kawung')
    rim(81, 7.35, white, .35)
    rim(84, 20, white, .42, 2)
    if (i !== 0) bar(ring(i, 76.3, 0), ring(i, 81.25, 7.35), .34, concrete)
    bar(ring(i, 81.25, 7.35), ring(i, 84.2, 20, 2), .16, white)
    // Rounded outer edge, ribbed roof, open centre and lighting gantry.
    band([87, 20.4, 2], [86, 22.3, 2], 0xe9edf2)
    band([86, 22.3, 2], [69, 25.4, 2], 0xdbe3e8, 'roof', 2)
    band([69, 25.4, 2], [49, 24, 2], 0xe7edf1, 'roof', 2)
    band([49, 24, 2], [49, 22.8, 2], white)
    rim(49, 22.8, steel, .24, 2)
    for (const [r, y] of [[86, 22.4], [49, 24.1]])
      bar(ring(i, r, y, 2), ring(i, 69, 25.5, 2), .16, white)
    if (i % 2 === 0) {
      for (const r of [49, 84]) bar(ring(i, r, 22.7, 2), ring(i, 68, 21, 2), .22, steel)
      bar(ring(i, 78, 16.4, 2), ring(i, 68, 21, 2), .31, white)
      bar(ring(i, 68, 21, 2), ring(i, 69, 25.4, 2), .14, steel)
    }
    if (i % 3 === 0) band([50, 21.85, 2], [50, 22.6, 2], 0xfffce7)
  }
  // Keep the corridor open down the middle, including the sign supports.
  for (const side of [-1, 1]) {
    beam([side * 8, 5.5, 116], [side * 13, 8.1, 119], .21, steel)
    beam([side * 8, 5.5, 116], [side * 8, 8.1, 119], .21, steel)
    for (let z = 94; z < 112; z += 4)
      block(side * (z - 37) * .086, .15, z, .15, 2.8, .22, white)
  }
  for (let x = -5; x <= 5; x += 2) {
    block(x, 0, 123, .24, 1, .24, steel)
    block(x, .76, 123, .25, .1, .25, 0xffca33)
    solid(x, 123, .24, .24)
  }
  sign('stadiumName', 'STADION MANAHAN', '#9e1e26', '#fff9e8', 95)
  sign('stadiumGate', 'A    •    AKSES LAPANGAN', '#172f3e', '#fff2ce', 75)
  block(0, 8, 119, 31, 4, 3.2, red)
  face(0, 8, 120.65, 31, 4, 0xffffff, 'stadiumName')
  block(0, 5.6, 114, 19, .54, 8, steel)
  face(0, 4.5, 116.5, 9, 1.52, 0xffffff, 'stadiumGate')
  for (const side of [-1, 1]) {
    block(side * 8, 0, 116, 1.2, 5.7, 1.2, red)
    solid(side * 8, 116, 1.2, 1.2)
    ground(side * 2.35, 117, .17, 52, .024, 0xffce4b)
  }
}
