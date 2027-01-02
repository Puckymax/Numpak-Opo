import * as T from 'three'
import { texture } from './world'
import { bebekIndicator, bebekKph } from './sfx.mjs'

const { sin, cos, PI } = Math
const sides = [-1, 1]
const ink = 0x191c22,
  graphite = 0x40434a,
  silver = 0xadb3b4,
  amber = 0xf48b0d
const gold = 0xf3ae48

// Local front is -Z. The steering group pivots on the front wheel centreline.
// Keep rims, spokes, drums and sprocket on the hubs, separate from the shocks.
export function bebek(body, bars, brake, wheels, parts, kit) {
  const {
    put,
    part,
    box,
    rod,
    pipe,
    ring,
    egg,
    label,
    batchTransit: merge,
    paint,
    tire,
    steel,
    loft,
    surface,
    disk,
  } = kit
  const axle = 0.627,
    r = parts.radius
  const cream = new T.MeshStandardMaterial({
    color: 0xffebbf,
    metalness: 0.12,
    roughness: 0.32,
    side: T.DoubleSide,
  })
  const rubber = new T.MeshStandardMaterial({ color: 0x1a1616, roughness: 0.78, side: T.DoubleSide })
  const lamp = (parts.headlight = new T.MeshStandardMaterial({
    color: 0xfff5da,
    emissive: 0xffe4ac,
    emissiveIntensity: 0.65,
  }))
  for (const front of [true, false]) {
    const z = front ? -axle : axle
    const hub = put(front ? bars : body, new T.Group(), 0, r, z)
    wheels.push(hub)
    const w = front ? 0.038 : 0.044
    surface(hub, tire, 16, 56, (u, v) => {
      const a = 2 * PI * u,
        b = 2 * PI * v
      const radius = 0.253 + (r - 0.253) * cos(b)
      return [w * sin(b), radius * cos(a), radius * sin(a)]
    })
    disk(hub, graphite, 0, 0, 0, 0.074, 0.108)
    for (const s of sides) {
      ring(hub, steel, s * 0.021, 0, 0, 0.216, 0.011)
      ring(hub, ink, s * 0.031, 0, 0, 0.235, 0.002)
      disk(hub, steel, s * 0.053, 0, 0, 0.068, 0.012)
      ring(hub, silver, s * 0.058, 0, 0, 0.053, 0.006)
      for (let j = 0; j < 18; j++) {
        const a = ((j + (s > 0 ? 0.5 : 0)) * PI) / 9,
          b = a + (j % 2 ? 0.63 : -0.63)
        rod(
          hub,
          steel,
          [s * 0.043, 0.065 * cos(b), 0.065 * sin(b)],
          [s * 0.012, 0.217 * cos(a), 0.217 * sin(a)],
          0.0024,
          5,
        )
      }
      disk(hub, graphite, s * 0.061, 0, 0, 0.021, 0.014)
      disk(hub, steel, s * 0.074, 0, 0, 0.013, 0.035)
    }
    if (!front) {
      disk(hub, graphite, -0.087, 0, 0, 0.088, 0.012)
      ring(hub, silver, -0.093, 0, 0, 0.074, 0.005)
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4
        disk(hub, steel, -0.095, 0.052 * cos(a), 0.052 * sin(a), 0.007, 0.009)
      }
    }
    merge(hub)
    surface(front ? bars : body, paint, 26, 12, (u, v) => {
      const a = front ? -1.16 + 2.61 * v : -0.94 + 2.4 * v
      const b = (u - 0.5) * 2.7,
        radius = r - 0.03 + 0.078 * cos(b)
      return [0.071 * sin(b), r + radius * cos(a), z + radius * sin(a)]
    })
  }

  // The pressed-steel spine drops between the steering head and seat.
  loft(body, paint, [
    [-0.53, 0.827, 0.04, 0.056],
    [-0.44, 0.773, 0.111, 0.149],
    [-0.328, 0.574, 0.088, 0.109],
    [-0.18, 0.489, 0.082, 0.073],
    [-0.01, 0.457, 0.103, 0.084],
    [0.156, 0.545, 0.129, 0.161],
    [0.32, 0.631, 0.151, 0.112],
    [0.587, 0.69, 0.134, 0.073],
    [0.792, 0.7, 0.093, 0.035],
    [0.81, 0.69, 0.016, 0.01],
  ])
  loft(
    body,
    paint,
    [
      [0.004, 0.563, 0.02, 0.02],
      [0.075, 0.577, 0.126, 0.111],
      [0.205, 0.62, 0.166, 0.143],
      [0.368, 0.646, 0.164, 0.109],
      [0.57, 0.69, 0.154, 0.081],
      [0.77, 0.722, 0.138, 0.055],
      [0.806, 0.72, 0.04, 0.02],
    ],
    0.65,
  )
  // Two gently curved wings sweep back at the rider's knees.
  for (const s of sides) {
    const wing = (u, v) => {
      const z = -0.466 + 0.29 * v + 0.1 * v * v + 0.107 * u * u
      return [
        s * (0.053 + u * (0.088 + 0.113 * sin(PI * v) + 0.045 * v)),
        0.914 - 0.53 * v - 0.045 * u * u + 0.035 * sin(PI * v),
        z,
      ]
    }
    surface(body, cream, 20, 14, wing)
    pipe(body, ink, 0.006, ...Array.from({ length: 12 }, (_, i) => wing(1, i / 11)))
    pipe(body, cream, 0.015, ...Array.from({ length: 8 }, (_, i) => wing(i / 7, 1)))
    for (const v of [0.12, 0.73]) disk(body, silver, ...wing(0.93, v), 0.008, 0.015)
    pipe(
      body,
      gold,
      0.007,
      [s * 0.14, 0.64, 0.062],
      [s * 0.169, 0.671, 0.23],
      [s * 0.154, 0.728, 0.544],
      [s * 0.113, 0.742, 0.744],
    )
    pipe(body, cream, 0.004, [s * 0.144, 0.624, 0.066], [s * 0.17, 0.655, 0.23], [s * 0.154, 0.708, 0.544])
    const badge = label(body, 'LARAS 110', s * 0.167, 0.601, 0.256, 0.202, 0.046, '#4a1117', '#ffd58e')
    badge.rotation.y = (s * PI) / 2
    badge.rotation.x = -0.095
    // Twin oil dampers, coil springs, passenger steps and swingarm.
    const x = s * 0.119
    rod(body, graphite, [x, 0.322, 0.04], [x, r, axle], 0.027, 6)
    const low = new T.Vector3(x, r + 0.018, axle - 0.031),
      high = new T.Vector3(x, 0.684, 0.478)
    rod(body, steel, low.toArray(), high.toArray(), 0.017)
    rod(body, paint, low.clone().lerp(high, 0.63).toArray(), high.toArray(), 0.038)
    const coil = Array.from({ length: 81 }, (_, i) => {
      const a = (i * PI) / 5
      return low
        .clone()
        .lerp(high, 0.06 + i * 0.0074)
        .add(new T.Vector3(0.031 * cos(a), 0.01 * sin(a), 0.03 * sin(a)))
    })
    part(body, new T.TubeGeometry(new T.CatmullRomCurve3(coil), 80, 0.005, 6), steel, 0, 0, 0)
    for (const p of [low, high]) disk(body, steel, x, p.y, p.z, 0.019, 0.093)
    rod(body, ink, [x, 0.49, 0.28], [s * 0.195, 0.291, 0.454], 0.016)
    rod(body, ink, [x, 0.335, 0.28], [s * 0.195, 0.291, 0.454], 0.015)
    disk(body, ink, s * 0.216, 0.293, 0.454, 0.021, 0.105)
    disk(body, ink, s * 0.207, 0.255, 0.027, 0.025, 0.15)
    for (let j = 0; j < 6; j++) disk(body, graphite, s * (0.187 + 0.015 * j), 0.255, 0.027, 0.027, 0.006)
    // Front telescopic fork and cable-operated drum brake.
    rod(bars, steel, [s * 0.075, r, -axle], [s * 0.075, 0.94, -0.432], 0.019)
    rod(bars, silver, [s * 0.075, r - 0.025, -axle - 0.007], [s * 0.075, 0.505, -0.565], 0.03)
    rod(bars, paint, [s * 0.075, 0.55, -0.553], [s * 0.075, 0.903, -0.449], 0.041)
    disk(bars, steel, s * 0.095, r, -axle, 0.015, 0.034)
    pipe(bars, ink, 0.006, [s * 0.1, 1, -0.468], [s * 0.123, 0.665, -0.484], [s * 0.093, 0.369, -0.566])
  }
  loft(body, paint, [
    [-0.615, 0.751, 0.013, 0.018],
    [-0.555, 0.77, 0.11, 0.077],
    [-0.496, 0.801, 0.123, 0.121],
    [-0.432, 0.828, 0.092, 0.105],
    [-0.387, 0.811, 0.03, 0.042],
  ])
  box(body, steel, 0, 0.798, -0.608, 0.056, 0.096, 0.019, 0.008).rotation.x = 0.22
  box(body, paint, 0, 0.799, -0.621, 0.036, 0.064, 0.009, 0.006).rotation.x = 0.22
  // Horizontal single with cooling fins, chain case and a swept chrome exhaust.
  box(body, graphite, 0, 0.299, 0.054, 0.281, 0.204, 0.324, 0.064)
  for (let j = 0; j < 9; j++)
    box(body, silver, 0, 0.314 + j * 0.002, -0.097 - j * 0.018, 0.198, 0.148, 0.01, 0.004, 1)
  box(body, graphite, 0, 0.332, -0.263, 0.174, 0.136, 0.038, 0.015)
  for (const s of sides) {
    disk(body, silver, s * 0.126, 0.308, 0.06, 0.112, 0.048)
    disk(body, steel, s * 0.151, 0.308, 0.06, 0.079, 0.012)
    disk(body, graphite, s * 0.159, 0.308, 0.06, 0.042, 0.008)
    for (let j = 0; j < 6; j++)
      disk(
        body,
        graphite,
        s * 0.152,
        0.308 + 0.094 * sin((j * PI) / 3),
        0.06 + 0.094 * cos((j * PI) / 3),
        0.006,
        0.009,
      )
  }
  box(body, ink, -0.094, 0.39, 0.342, 0.046, 0.047, 0.594, 0.015).rotation.x = 0.048
  rod(body, graphite, [-0.092, 0.235, 0.088], [-0.092, 0.205, axle], 0.009)
  pipe(
    body,
    steel,
    0.023,
    [0, 0.262, -0.23],
    [0.038, 0.156, -0.212],
    [0.145, 0.145, 0.01],
    [0.19, 0.196, 0.307],
  )
  rod(body, steel, [0.192, 0.19, 0.254], [0.196, 0.342, 0.944], 0.061, 28)
  rod(body, ink, [0.196, 0.342, 0.944], [0.196, 0.346, 0.962], 0.047, 24)
  box(body, silver, 0.248, 0.273, 0.64, 0.022, 0.069, 0.469, 0.01).rotation.x = -0.214
  for (const z of [0.47, 0.812]) disk(body, graphite, 0.261, 0.273 + (z - 0.64) * 0.214, z, 0.008, 0.009)
  rod(body, ink, [-0.102, 0.277, 0.074], [-0.246, 0.277, 0.074], 0.012)
  rod(body, steel, [-0.244, 0.277, 0.146], [-0.244, 0.282, -0.084], 0.012)
  disk(body, ink, -0.25, 0.282, -0.084, 0.015, 0.058)
  // Lift the complete cushion around its front hinge. The grab rail stays on the frame.
  const hinge = put(body, new T.Group(), 0, 0.755, 0.015)
  const saddle = put(hinge, new T.Group(), 0, -0.755, -0.015)
  loft(
    saddle,
    rubber,
    [
      [-0.042, 0.76, 0.028, 0.018],
      [-0.009, 0.774, 0.12, 0.064],
      [0.131, 0.775, 0.16, 0.075],
      [0.297, 0.792, 0.17, 0.081],
      [0.49, 0.813, 0.172, 0.082],
      [0.69, 0.817, 0.163, 0.074],
      [0.779, 0.818, 0.119, 0.059],
      [0.803, 0.815, 0.01, 0.012],
    ],
    0.61,
  )
  for (const s of sides) {
    pipe(
      saddle,
      silver,
      0.004,
      [s * 0.108, 0.757, -0.01],
      [s * 0.164, 0.749, 0.161],
      [s * 0.172, 0.775, 0.434],
      [s * 0.159, 0.785, 0.69],
      [s * 0.114, 0.792, 0.778],
    )
    pipe(
      body,
      steel,
      0.014,
      [s * 0.147, 0.691, 0.537],
      [s * 0.19, 0.752, 0.69],
      [s * 0.18, 0.79, 0.84],
      [0, 0.795, 0.875],
    )
  }
  pipe(
    saddle,
    ink,
    0.014,
    [-0.17, 0.765, 0.387],
    [-0.176, 0.843, 0.387],
    [-0.121, 0.882, 0.387],
    [0, 0.89, 0.387],
    [0.121, 0.882, 0.387],
    [0.176, 0.843, 0.387],
    [0.17, 0.765, 0.387],
  )
  merge(saddle)
  const tank = put(body, new T.Group(), 0, 0, 0)
  const neck = 0.54
  box(tank, graphite, 0, 0.748, 0.43, 0.268, 0.063, 0.61, 0.028)
  box(tank, ink, 0, 0.775, 0.252, 0.197, 0.026, 0.214, 0.012)
  for (const side of sides) {
    box(tank, silver, side * 0.105, 0.781, neck, 0.019, 0.009, 0.236, 0.003)
    rod(tank, silver, [side * 0.084, 0.777, 0.673], [side * 0.084, 0.788, 0.673], 0.009)
  }
  rod(tank, silver, [0, 0.773, neck], [0, 0.801, neck], 0.073, 32)
  rod(tank, ink, [0, 0.801, neck], [0, 0.804, neck], 0.051, 32)
  merge(tank)
  tank.visible = false
  parts.filler = {
    side: 0, back: neck, height: 0.804, tilt: 0.55,
    open(value) {
      hinge.rotation.x = value ? -1.59 : 0
      tank.visible = value
    },
    get exposed() { return tank.visible && hinge.rotation.x < -1.5 },
  }
  box(body, ink, 0, 0.676, 0.815, 0.245, 0.128, 0.119, 0.027)
  box(body, brake, 0, 0.69, 0.86, 0.207, 0.087, 0.082, 0.021)
  box(body, ink, 0, 0.497, 0.899, 0.215, 0.278, 0.027, 0.013).rotation.x = -0.26
  label(body, 'AD  7107  LS', 0, 0.493, 0.921, 0.244, 0.091).rotation.x = -0.26
  for (const s of sides) {
    rod(body, ink, [0, 0.672, 0.81], [s * 0.187, 0.672, 0.81], 0.016)
    box(body, amber, s * 0.184, 0.672, 0.821, 0.084, 0.069, 0.091, 0.022)
  }
  controls(bars, parts, lamp, kit)
  merge(body)
  merge(bars)
}

function controls(bars, parts, lamp, { paint, steel, box, rod, pipe, egg, part, loft }) {
  // Fluted headlight and the two indicator lenses turn with the bars.
  loft(
    bars,
    paint,
    [
      [-0.671, 1.012, 0.09, 0.048],
      [-0.626, 1.016, 0.178, 0.092],
      [-0.551, 1.013, 0.222, 0.103],
      [-0.468, 1.019, 0.207, 0.09],
      [-0.405, 1.016, 0.116, 0.039],
      [-0.397, 1.012, 0.009, 0.01],
    ],
    0.59,
  )
  box(bars, steel, 0, 1.021, -0.642, 0.258, 0.157, 0.072, 0.027)
  box(bars, ink, 0, 1.021, -0.664, 0.229, 0.128, 0.046, 0.021)
  box(bars, lamp, 0, 1.021, -0.681, 0.216, 0.113, 0.04, 0.018)
  for (let i = -7; i <= 7; i++) box(bars, 0xe5dabc, 0.013 * i, 1.021, -0.701, 0.002, 0.088, 0.002)
  for (const s of sides) {
    box(bars, amber, s * 0.17, 1.012, -0.618, 0.084, 0.084, 0.082, 0.019).rotation.y = -s * 0.23
    rod(bars, ink, [0, 1.042, -0.524], [s * 0.42, 1.04, -0.432], 0.019)
    rod(bars, ink, [s * 0.275, 1.041, -0.459], [s * 0.42, 1.041, -0.429], 0.026)
    box(bars, graphite, s * 0.251, 1.042, -0.465, 0.072, 0.077, 0.076, 0.015)
    box(bars, s > 0 ? 0xdc2920 : ink, s * 0.25, 1.052, -0.423, 0.031, 0.018, 0.011, 0.004)
    rod(bars, steel, [s * 0.42, 1.041, -0.429], [s * 0.433, 1.041, -0.426], 0.023)
    pipe(
      bars,
      steel,
      0.009,
      [s * 0.221, 1.062, -0.484],
      [s * 0.241, 1.159, -0.511],
      [s * 0.36, 1.265, -0.537],
    )
    egg(bars, ink, s * 0.364, 1.264, -0.537, 0.091, 0.059, 0.03)
    egg(bars, steel, s * 0.364, 1.264, -0.519, 0.083, 0.05, 0.019)
  }
  pipe(bars, steel, 0.008, [0.239, 1.033, -0.491], [0.29, 1.033, -0.54], [0.409, 1.018, -0.509])
  const canvas = texture(512, 256, () => {})
  const dial = new T.MeshBasicMaterial({ map: canvas })
  box(bars, ink, 0, 1.142, -0.49, 0.246, 0.136, 0.068, 0.021).rotation.x = -0.7
  part(bars, new T.PlaneGeometry(0.217, 0.107), dial, 0, 1.168, -0.461).rotation.x = -0.7
  const ctx = canvas.image.getContext('2d')
  let last
  parts.gauge = (speed) => {
    const kph = bebekKph(speed)
    const gear = bebekIndicator(speed)
    const key = kph + gear
    if (key === last) return
    last = key
    ctx.fillStyle = '#11191e'
    ctx.fillRect(0, 0, 512, 256)
    ctx.textAlign = 'center'
    ctx.font = 'bold 21px Arial'
    const angle = (n) => PI * (1.08 + (0.84 * n) / 120)
    const point = (n, r) => [186 + r * cos(angle(n)), 196 + r * sin(angle(n))]
    for (let n = 0; n <= 120; n += 5) {
      ctx.strokeStyle = n >= 100 ? '#ff775b' : '#fff1cd'
      ctx.fillStyle = ctx.strokeStyle
      ctx.lineWidth = n % 20 ? 3 : 6
      ctx.beginPath()
      ctx.moveTo(...point(n, 164))
      ctx.lineTo(...point(n, n % 20 ? 153 : 144))
      ctx.stroke()
      if (n % 20 === 0) {
        const [x, y] = point(n, 122)
        ctx.fillText(n, x, y + 7)
      }
    }
    ctx.fillStyle = '#d3bc8d'
    ctx.fillText('km/h', 186, 153)
    ctx.strokeStyle = '#ff4528'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(186, 196)
    ctx.lineTo(...point(kph, 149))
    ctx.stroke()
    ctx.fillStyle = '#d0d6cb'
    ctx.beginPath()
    ctx.arc(186, 196, 14, 0, PI * 2)
    ctx.fill()
    ctx.fillText('GIGI', 427, 65)
    ctx.fillStyle = gear === 'N' ? '#86ffac' : '#ffc454'
    ctx.font = 'bold 104px Arial'
    ctx.fillText(gear, 427, 169)
    ctx.font = 'bold 21px Arial'
    ctx.fillStyle = '#ddd'
    ctx.fillText('LARAS  110', 427, 218)
    canvas.needsUpdate = true
  }
  parts.gauge(0)
}
