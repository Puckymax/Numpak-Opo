import { cargoBody } from './cargo-body'
import { link } from './riders.mjs'
import * as T from 'three'
import { texture } from './world'
import { batch } from './motor'

const { cos, sin, PI } = Math
const black = 0x15191e,
  graphite = 0x2c3239,
  rubber = 0x191a1d,
  amber = 0xff9416,
  white = 0xf4f3e9
const metal = (color, metalness = 0.58, roughness = 0.32) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
const steel = metal(0xaeb7bd),
  bright = metal(0xe8ecee, 0.72, 0.22)
const glass = new T.MeshStandardMaterial({
  color: 0x496677,
  transparent: true,
  opacity: 0.39,
  depthWrite: false,
  metalness: 0.4,
  roughness: 0.13,
  side: T.DoubleSide,
})
const paint = (color) =>
  new T.MeshPhysicalMaterial({
    color,
    metalness: 0.24,
    roughness: 0.31,
    clearcoat: 0.76,
    clearcoatRoughness: 0.18,
  })
const lens = (color) =>
  new T.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.36,
    metalness: 0.21,
    roughness: 0.2,
  })
const headlamp = lens(0xddebff)
// Cut the silhouette in the vertical plane, then extrude across the vehicle.
// Model coordinates are in metres, Z negative towards the front.
export function fittings({ part, box, rod }) {
  function profile(g, m, x, width, points, bevel = 0.01) {
    const shape = new T.Shape(points.map(([z, y]) => new T.Vector2(-z, y)))
    const mesh = part(
      g,
      new T.ExtrudeGeometry(shape, {
        depth: width,
        bevelEnabled: !!bevel,
        bevelSegments: 2,
        bevelSize: bevel,
        bevelThickness: bevel,
      }),
      m,
      x - width / 2,
      0,
      0,
    )
    mesh.rotation.y = PI / 2
    return mesh
  }
  function panel(g, x, y, z, w, h, face, draw, ratio = 4) {
    const map = texture(1024, 1024 / ratio, (ctx, W, H) => {
      ctx.scale(W / 1000, H / 200)
      draw(ctx)
    })
    map.anisotropy = 4
    const mesh = part(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0.12 }),
      x,
      y,
      z,
    )
    mesh.rotation.y = face
    return mesh
  }
  function plate(g, x, y, z, w, h, face, title, bg, fg = white) {
    panel(g, x, y, z, w, h, face, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 1000, 200)
      c.fillStyle = typeof fg === 'string' ? fg : '#fefefe'
      c.font = '900 154px Arial'
      c.textAlign = 'center'
      c.fillText(title, 500, 155, 932)
    })
  }
  const pin = (g, m, x, y, z, length, r, n = 12) =>
    rod(g, m, [x - length / 2, y, z], [x + length / 2, y, z], r, n)
  return { profile, panel, plate, pin }
}

function axle(g, s, tools) {
  const { part, box, rod, ring, put } = tools
  const { pin } = fittings(tools)
  const hub = put(g, new T.Group(), 0, 0, 0)
  const rim = (m, x, r, t) => ring(hub, m, s * x, 0, 0, r, t)
  // A broad, rounded shoulder, flat tread and a recessed steel wheel dish.
  const section = [
    [0.315, -0.171],
    [0.46, -0.19],
    [0.515, -0.157],
    [0.537, -0.13],
    [0.537, 0.13],
    [0.515, 0.157],
    [0.46, 0.19],
    [0.315, 0.171],
    [0.315, -0.171],
  ]
  const lathe = part(
    hub,
    new T.LatheGeometry(
      section.map((p) => new T.Vector2(...p)),
      56,
    ),
    rubber,
    0,
    0,
    0,
  )
  lathe.rotation.z = PI / 2
  for (const x of [-0.088, -0.03, 0.03, 0.088]) rim(0x08090a, x, 0.534, 0.005)
  for (let k = 0; k < 44; k++) {
    const a = (k * PI) / 22
    for (const d of [-1, 1])
      box(hub, 0x242428, d * 0.119, 0.53 * cos(a), 0.53 * sin(a), 0.07, 0.017, 0.048).rotation.x = a
  }
  pin(hub, graphite, 0, 0, 0, 0.29, 0.327, 40)
  pin(hub, steel, s * 0.14, 0, 0, 0.054, 0.31, 40)
  rim(bright, 0.175, 0.309, 0.026)
  rim(0x363a40, 0.186, 0.369, 0.006)
  rim(black, 0.192, 0.439, 0.005)
  pin(hub, graphite, s * 0.172, 0, 0, 0.032, 0.182, 32)
  pin(hub, steel, s * 0.198, 0, 0, 0.086, 0.115, 24)
  rim(bright, 0.23, 0.102, 0.012)
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5
    pin(hub, black, s * 0.168, 0.245 * cos(a), 0.245 * sin(a), 0.01, 0.039)
    pin(hub, bright, s * 0.199, 0.145 * cos(a), 0.145 * sin(a), 0.04, 0.021, 6)
  }
  batch(hub)
  return hub
}

export function truck(g, fire, wheels, parts, brake, tools, freight) {
  const { part, put, box, rod, pipe, ring, egg, label } = tools
  const { profile, panel, plate, pin } = fittings(tools)
  const c = paint(fire ? 0xcb121b : freight === 10 ? 0x008987 : freight === 11 ? 0xeda01b : 0x1178a5)
  const accent = fire ? 0xffd532 : freight ? 0x243547 : 0x63dded
  const sides = [-1, 1]
  const axles = [-2.58, 1.67, 2.85]
  // Ladder chassis, leaf springs, differentials and fuel tank.
  for (const z of axles) {
    pin(g, black, 0, 0.54, z, 2.16, 0.112)
    egg(g, graphite, 0, 0.54, z, 0.28, 0.23, 0.22)
  }
  for (const s of sides) {
    box(g, graphite, s * 0.54, 0.83, 0, 0.18, 0.3, 7.38)
    for (const z of axles) {
      box(g, black, s * 0.66, 0.656, z, 0.154, 0.097, 1.23)
      const steer = put(g, new T.Group(), s * 1.055, 0.54, z)
      const wheel = axle(steer, s, tools)
      wheels.push(wheel)
      if (z < 0) (parts.steer ??= []).push(steer)
    }
    box(g, steel, s * 0.898, 0.777, -0.214, 0.563, 0.625, 1.75, 0.132)
    for (const z of [-0.83, 0.4]) box(g, graphite, s * 0.91, 0.777, z, 0.58, 0.642, 0.086, 0.11)
    for (const y of [0.49, 0.724]) box(g, steel, s * 1.193, y, -0.17, 0.085, 0.115, 1.992, 0.023)
    box(g, black, s * 1.054, 0.389, 3.483, 0.423, 0.485, 0.042)
    box(g, white, s * 1.055, 0.225, 3.506, 0.39, 0.035, 0.008)
  }
  // The cab tapers above the belt line. Keep the wheel wells open.
  box(g, c, 0, 1.54, -2.705, 2.44, 0.813, 2.33, 0.131)
  box(g, c, 0, 2.364, -1.618, 2.375, 1.32, 0.148, 0.062)
  box(g, c, 0, 3.083, -2.646, 2.43, 0.219, 2.256, 0.103)
  box(g, graphite, 0, 2.991, -2.692, 2.36, 0.081, 2.11, 0.034)
  box(g, c, 0, 3.116, -3.769, 2.363, 0.09, 0.285, 0.04).rotation.x = -0.123
  box(g, black, 0, 1.933, -3.846, 2.304, 0.109, 0.09, 0.04)
  // Wide laminated front glass, two swept wipers, corner pillars.
  box(g, glass, 0, 2.47, -3.798, 2.271, 1.091, 0.018).rotation.x = 0.129
  for (const s of sides) {
    const x = s * 1.162
    rod(g, c, [x, 1.86, -3.815], [s * 1.118, 3.054, -3.678], 0.085)
    rod(g, black, [s * 1.085, 1.909, -3.862], [s * 1.06, 3.025, -3.718], 0.03)
    box(g, c, x, 2.45, -1.746, 0.126, 1.21, 0.287, 0.036)
    box(g, black, x, 2.44, -2.272, 0.092, 1.063, 0.075)
    box(g, glass, x, 2.461, -2.765, 0.013, 1.052, 1.778)
    box(g, black, s * 1.183, 1.941, -2.764, 0.063, 0.066, 1.81)
    box(g, black, s * 1.198, 2.982, -2.735, 0.07, 0.075, 2.02)
    const w = s * 0.528
    rod(g, black, [w - 0.212, 1.932, -3.904], [w + 0.11, 2.064, -3.879], 0.02)
    rod(g, black, [w - 0.399, 2.022, -3.881], [w + 0.389, 2.096, -3.871], 0.022)
    for (const y of [2.083, 2.812]) rod(g, black, [x, y, -3.53], [s * 1.357, y, -3.678], 0.027)
    rod(g, black, [s * 1.354, 2.063, -3.681], [s * 1.354, 2.833, -3.681], 0.025)
    for (const [y, h] of [
      [2.546, 0.46],
      [2.191, 0.193],
    ]) {
      box(g, graphite, s * 1.334, y, -3.626, 0.189, h, 0.112, 0.048)
      box(g, steel, s * 1.334, y, -3.568, 0.165, h - 0.026, 0.012, 0.005)
    }
    box(g, black, s * 1.219, 1.755, -2.008, 0.043, 0.074, 0.245, 0.018)
    for (const z of [-1.829, -3.59]) box(g, 0x351f25, s * 1.222, 1.594, z, 0.008, 0.6, 0.012)
    for (const y of [0.47, 0.724, 0.981]) {
      box(g, graphite, s * 1.023, y, -3.523, 0.371, 0.072, 0.491)
      box(g, bright, s * 1.206, y, -3.523, 0.031, 0.057, 0.472)
    }
    box(g, c, s * 1.058, 0.917, -1.773, 0.284, 0.584, 0.3, 0.044)
    box(g, black, s * 1.056, 0.408, -1.894, 0.438, 0.52, 0.038)
    for (const z of axles) {
      const arc = []
      for (let i = 0; i <= 16; i++) {
        const a = (i * PI) / 16
        arc.push([z + 0.592 * cos(a), 0.54 + 0.592 * sin(a)])
      }
      for (let i = 16; i >= 0; i--) {
        const a = (i * PI) / 16
        arc.push([z + 0.655 * cos(a), 0.54 + 0.655 * sin(a)])
      }
      profile(g, z < 0 ? graphite : black, s * 1.067, 0.421, arc, 0.004)
    }
    for (const z of [-3.669, -1.448, 0.765, 3.57])
      box(g, amber, s * 1.214, 1.085, z, 0.047, 0.061, 0.131, 0.017)
    // Door crest and a pair of reflective stripes.
    for (const [y, h, m] of [
      [1.407, 0.108, white],
      [1.305, 0.04, accent],
    ])
      box(g, m, s * 1.222, y, -2.727, 0.013, h, 1.99)
    panel(g, s * 1.227, 1.673, -2.79, 1.143, 0.315, (s * PI) / 2, (ctx) => {
      ctx.fillStyle = fire ? '#b20f19' : freight ? '#133640' : '#09638f'
      ctx.fillRect(0, 0, 1000, 200)
      ctx.fillStyle = '#ffe195'
      ctx.beginPath()
      ctx.arc(102, 96, 78, 0, PI * 2)
      ctx.fill()
      ctx.fillStyle = '#142637'
      ctx.font = '900 87px Arial'
      ctx.fillText(fire ? '01' : freight || '08', 54, 128)
      ctx.fillStyle = 'white'
      ctx.font = '900 103px Arial'
      ctx.fillText(fire ? 'DAMKAR' : freight ? 'SOLO KARGO' : 'AIR BERSIH', 224, 109, 737)
      ctx.font = 'bold 49px Arial'
      ctx.fillText('S U R A K A R T A', 232, 176)
    })
    box(g, graphite, s * 0.56, 1.77, -2.336, 0.711, 0.19, 0.641, 0.089)
    box(g, graphite, s * 0.56, 2.035, -2.046, 0.689, 0.821, 0.163, 0.071).rotation.x = 0.092
    box(g, black, s * 0.56, 2.51, -2.02, 0.423, 0.253, 0.142, 0.064)
    box(g, 0x43464c, s * 0.56, 2.13, -2.134, 0.45, 0.542, 0.078, 0.031)
  }
  box(g, black, 0, 1.307, -2.707, 2.18, 0.26, 2.03)
  box(g, graphite, 0, 1.844, -3.446, 2.248, 0.33, 0.53, 0.099)
  box(g, black, 0.563, 2.021, -3.276, 0.717, 0.213, 0.244, 0.062)
  const display = (parts.display = texture(256, 128, () => {}))
  part(g, new T.PlaneGeometry(0.221, 0.115), new T.MeshBasicMaterial({ map: display }), 0.56, 2.023, -3.151)
  for (const side of [-1, 1]) {
    const x = 0.56 + side * 0.231
    ring(g, steel, x, 2.022, -3.146, 0.083, 0.009, 'z')
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.433
      box(
        g,
        j > 3 ? 0xf63d28 : white,
        x + 0.064 * sin(a),
        2.022 + 0.064 * cos(a),
        -3.142,
        0.007,
        0.016,
        0.006,
      ).rotation.z = -a
    }
    rod(g, 0xff5026, [x, 2.022, -3.135], [x - 0.044 * side, 2.062, -3.135], 0.004)
  }
  rod(g, black, [0.56, 1.47, -3.38], [0.56, 2.01, -2.912], 0.065)
  const steering = (parts.truckWheel = put(g, new T.Group(), 0.56, 2.016, -2.9))
  steering.rotation.x = -0.97
  ring(steering, black, 0, 0, 0, 0.249, 0.021, 'z')
  box(steering, graphite, 0, 0, 0, 0.43, 0.072, 0.056, 0.019)
  box(steering, graphite, 0, -0.117, 0, 0.053, 0.224, 0.043)
  box(steering, black, 0, 0, 0.027, 0.168, 0.126, 0.041, 0.018)
  // Grille with a recessed radiator, staggered lamp optics and a scuff plate.
  box(g, c, 0, 0.936, -3.73, 2.394, 0.816, 0.346, 0.079)
  box(g, graphite, 0, 0.658, -3.824, 2.411, 0.31, 0.211, 0.064)
  box(g, black, 0, 1.187, -3.9, 1.572, 0.649, 0.077, 0.036)
  for (let i = 0; i < 10; i++) box(g, 0x383d44, 0, 0.892 + 0.063 * i, -3.944, 1.456, 0.019, 0.015)
  for (const y of [0.974, 1.197, 1.42]) box(g, steel, 0, y, -3.953, 1.533, 0.052, 0.042, 0.017)
  plate(g, 0, 1.722, -3.882, 0.854, 0.126, PI, fire ? 'D A M K A R' : 'S O L O', fire ? '#ae1117' : '#10638a')
  label(g, fire ? 'AD 113 KA' : freight ? 'AD 42' + freight + ' KP' : 'AD 4527 NO', 0, 0.67, -3.947, 0.55, 0.15).rotation.y = PI
  for (const s of sides) {
    box(g, black, s * 0.983, 1.13, -3.924, 0.409, 0.41, 0.072, 0.034)
    box(g, steel, s * 0.982, 1.149, -3.964, 0.365, 0.277, 0.024, 0.012)
    for (const x of [0.902, 1.062]) {
      rod(g, headlamp, [s * x, 1.15, -3.974], [s * x, 1.15, -3.993], 0.071, 24)
      ring(g, bright, s * x, 1.15, -3.999, 0.075, 0.012, 'z')
    }
    box(g, amber, s * 0.978, 1.319, -3.978, 0.343, 0.075, 0.04, 0.019)
    box(g, white, s * 0.987, 0.945, -3.964, 0.329, 0.029, 0.022)
    box(g, black, s * 0.979, 0.657, -3.936, 0.286, 0.145, 0.046, 0.021)
    box(g, headlamp, s * 0.979, 0.656, -3.961, 0.194, 0.085, 0.023, 0.01)
    box(g, white, s * 0.926, 1.541, -3.881, 0.379, 0.093, 0.013)
    box(g, graphite, s * 0.946, 0.819, 3.746, 0.53, 0.24, 0.071, 0.032)
    for (const [k, m] of [brake, brake, white, amber].entries())
      box(g, m, s * (0.769 + k * 0.116), 0.825, 3.788, 0.094, 0.161, 0.032, 0.014)
    box(g, brake, s * 0.917, 0.469, 3.792, 0.37, 0.046, 0.02)
  }
  box(g, steel, 0, 0.468, 3.724, 2.416, 0.117, 0.124, 0.025)
  label(g, fire ? 'AD 113 KA' : freight ? 'AD 42' + freight + ' KP' : 'AD 4527 NO', 0, 0.801, 3.776, 0.554, 0.142)
  if (fire) fireBody(g, c, parts, tools)
  else if (freight) cargoBody(g, freight === 11, parts, tools)
  else waterBody(g, c, tools)
  batch(g)
}

function fireBody(g, c, parts, tools) {
  const { box, rod, ring, pipe } = tools
  const { plate, panel } = fittings(tools)
  box(g, c, 0, 2.157, 1.135, 2.411, 1.934, 5.016, 0.075)
  box(g, steel, 0, 3.133, 1.128, 2.37, 0.056, 4.976)
  for (const s of [-1, 1]) {
    const face = (PI * s) / 2
    for (let i = 0; i < 3; i++) {
      const z = -0.526 + 1.638 * i
      box(g, black, 1.21 * s, 2.067, z, 0.053, 1.549, 1.493, 0.024)
      panel(
        g,
        1.239 * s,
        2.072,
        z,
        1.43,
        1.464,
        face,
        (ctx) => {
          for (let j = 0; j < 25; j++) {
            const y = j * 8
            const grad = ctx.createLinearGradient(0, y, 0, y + 8)
            grad.addColorStop(0, '#f6fafb')
            grad.addColorStop(0.22, '#abb5b9')
            grad.addColorStop(0.75, '#95a0ab')
            grad.addColorStop(1, '#30363a')
            ctx.fillStyle = grad
            ctx.fillRect(0, y, 1000, 8)
          }
          ctx.fillStyle = '#d82219'
          ctx.fillRect(0, 154, 1000, 18)
          ctx.fillStyle = '#fff5d9'
          ctx.fillRect(0, 157, 1000, 8)
        },
        1,
      )
      box(g, graphite, 1.257 * s, 1.487, z, 0.042, 0.092, 0.47, 0.018)
      box(g, bright, 1.282 * s, 1.494, z, 0.019, 0.04, 0.362)
      for (const n of [-1, 1]) box(g, steel, 1.245 * s, 2.063, z + n * 0.723, 0.032, 1.499, 0.032)
    }
    plate(g, s * 1.214, 2.97, 1.122, 4.585, 0.216, face, 'PEMADAM KEBAKARAN    •    SURAKARTA', '#ab0710')
    rod(g, steel, [s * 1.123, 3.237, -1.22], [s * 1.123, 3.237, 3.51], 0.029)
    for (const z of [-1.2, 0.42, 2.035, 3.49])
      rod(g, steel, [s * 1.123, 3.142, z], [s * 1.123, 3.237, z], 0.022)
    // Roof rack, extension ladder and suction hoses.
    box(g, bright, s * 0.323, 3.29, 0.466, 0.061, 0.117, 6.11)
    for (const k of [0.55, 0.805]) {
      rod(g, graphite, [s * k, 3.269, -1.203], [s * k, 3.269, 3.447], 0.104, 20)
      for (const z of [-1.216, -1.03, 0.088, 1.615, 3.315, 3.448])
        rod(g, steel, [s * k, 3.269, z - 0.036], [s * k, 3.269, z + 0.036], 0.116, 20)
    }
    for (const x of [0.749, 1.079]) rod(g, steel, [s * x, 1.076, 3.795], [s * x, 3.21, 3.795], 0.028)
    for (let i = 0; i < 8; i++)
      rod(g, bright, [s * 0.749, 1.099 + 0.297 * i, 3.795], [s * 1.079, 1.099 + 0.297 * i, 3.795], 0.022)
    for (const y of [1.136, 2.97])
      for (const x of [0.749, 1.079]) rod(g, steel, [s * x, y, 3.617], [s * x, y, 3.798], 0.024)
    const flash = lens(0x2970ff)
    ;(parts.flash ??= []).push(flash)
    box(g, black, s * 0.706, 3.22, -3.249, 0.805, 0.064, 0.371, 0.03)
    box(g, flash, s * 0.706, 3.311, -3.249, 0.749, 0.14, 0.331, 0.055)
    for (let i = 0; i < 7; i++) box(g, flash, s * (0.409 + i * 0.096), 3.308, -3.416, 0.063, 0.084, 0.012)
    box(g, flash, s * 0.972, 2.889, 3.677, 0.245, 0.117, 0.046, 0.022)
  }
  for (let j = 0; j < 21; j++) box(g, steel, 0, 3.296, -2.45 + 0.29 * j, 0.626, 0.036, 0.066)
  for (const z of [-2.42, -1.01, 1.315, 3.247]) box(g, black, 0, 3.21, z, 0.798, 0.077, 0.126)
  // Rear discharge manifold with gauges, individual valve handles and hose reel.
  box(g, graphite, 0, 1.676, 3.656, 1.341, 1.129, 0.056)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.239
    rod(g, steel, [x, 1.457, 3.667], [x, 1.457, 3.868], 0.085, 20)
    ring(g, bright, x, 1.457, 3.884, 0.093, 0.016, 'z')
    rod(g, black, [x, 1.457, 3.861], [x, 1.457, 3.898], 0.062, 16)
    ring(g, i % 2 ? amber : c, x, 1.741, 3.765, 0.079, 0.017, 'z')
    rod(g, steel, [x, 1.741, 3.65], [x, 1.741, 3.777], 0.028)
    box(g, steel, x, 1.741, 3.761, 0.131, 0.015, 0.018)
    rod(g, white, [x, 2.014, 3.678], [x, 2.014, 3.706], 0.077, 24)
    ring(g, bright, x, 2.014, 3.71, 0.077, 0.01, 'z')
    rod(g, black, [x, 2.014, 3.716], [x + 0.031, 2.056, 3.716], 0.007)
  }
  plate(g, 0, 2.755, 3.651, 1.344, 0.362, 0, 'DAMKAR', '#ad0c13')
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      box(g, 0xffe642, s * (0.206 + i * 0.265), 1.007, 3.71, 0.112, 0.293, 0.019).rotation.z = s * 0.68
  pipe(
    g,
    black,
    0.035,
    [-0.573, 1.316, 3.711],
    [-0.5, 1.201, 3.829],
    [0.526, 1.201, 3.829],
    [0.573, 1.317, 3.711],
  )
}
function waterBody(g, c, tools) {
  const { part, box, rod, ring, pipe, egg } = tools
  const { plate, panel } = fittings(tools)
  const alloy = metal(0xd7e4ea, 0.46, 0.315)
  // Elliptical pressure vessel with dished ends and rolled hoops.
  const cross = [
    [0, -1.404],
    [0.64, -1.36],
    [0.95, -1.262],
    [1.124, -1.122],
    [1.173, -0.972],
    [1.173, 3.252],
    [1.133, 3.407],
    [0.938, 3.531],
    [0.64, 3.615],
    [0, 3.683],
  ]
  const tank = part(
    g,
    new T.LatheGeometry(
      cross.map((p) => new T.Vector2(...p)),
      64,
    ),
    alloy,
    0,
    2.248,
    0,
  )
  tank.rotation.x = PI / 2
  tank.scale.z = 0.874
  for (const z of [-0.907, 0.29, 2.137, 3.213]) {
    const belt = rod(g, c, [0, 2.248, z - 0.048], [0, 2.248, z + 0.048], 1.195, 64)
    belt.scale.z = 0.874
    for (const d of [-1, 1]) ring(g, bright, 0, 2.248, z + d * 0.049, 1.187, 0.012, 'z').scale.y = 0.874
    box(g, graphite, 0, 1.185, z, 1.875, 0.264, 0.183)
  }
  for (const s of [-1, 1]) {
    box(g, c, s * 0.696, 1.181, 1.11, 0.21, 0.153, 5.05)
    pipe(
      g,
      steel,
      0.028,
      [s * 0.667, 3.011, -0.901],
      [s * 0.667, 3.433, -0.962],
      [s * 0.667, 3.486, 1.205],
      [s * 0.667, 3.433, 3.181],
      [s * 0.667, 3.011, 3.127],
    )
    for (const z of [0.375, 1.983]) rod(g, steel, [s * 0.667, 2.999, z], [s * 0.667, 3.485, z], 0.023)
    rod(g, 0x233945, [s * 1.061, 1.504, -1.222], [s * 1.061, 1.504, 3.545], 0.135, 24)
    for (const z of [-1.16, -0.36, 0.879, 2.38, 3.491])
      rod(g, steel, [s * 1.061, 1.504, z - 0.057], [s * 1.061, 1.504, z + 0.057], 0.15, 24)
    box(g, c, s * 1.181, 2.275, 1.213, 0.044, 0.667, 1.624, 0.021)
    panel(
      g,
      s * 1.207,
      2.275,
      1.213,
      1.599,
      0.647,
      (s * PI) / 2,
      (ctx) => {
        ctx.fillStyle = '#066489'
        ctx.fillRect(0, 0, 1000, 200)
        ctx.fillStyle = '#fff'
        ctx.font = '900 111px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('AIR BERSIH', 500, 106, 925)
        ctx.font = 'bold 43px Arial'
        ctx.fillText('S U R A K A R T A', 500, 162)
        ctx.fillStyle = '#6fe2e8'
        ctx.fillRect(0, 186, 1000, 14)
      },
      2,
    )
  }
  for (const z of [-0.243, 2.55]) {
    rod(g, graphite, [0, 3.238, z], [0, 3.391, z], 0.369, 32)
    rod(g, c, [0, 3.388, z], [0, 3.435, z], 0.396, 32)
    for (let j = 0; j < 8; j++)
      rod(
        g,
        bright,
        [0.338 * sin((j * PI) / 4), 3.413, z + 0.338 * cos((j * PI) / 4)],
        [0.338 * sin((j * PI) / 4), 3.465, z + 0.338 * cos((j * PI) / 4)],
        0.023,
        6,
      )
    box(g, steel, 0, 3.49, z, 0.307, 0.044, 0.05)
  }
  for (const x of [0.495, 0.904]) {
    rod(g, steel, [x, 0.955, 3.74], [x, 3.259, 3.74], 0.035)
    for (const y of [1.276, 2.934]) rod(g, steel, [x, y, 3.13], [x, y, 3.747], 0.027)
  }
  for (let i = 0; i < 8; i++)
    rod(g, bright, [0.495, 1.012 + i * 0.303, 3.74], [0.904, 1.012 + i * 0.303, 3.74], 0.025)
  box(g, c, 0, 2.352, 3.68, 1.747, 0.55, 0.059)
  plate(g, -0.167, 2.359, 3.716, 1.256, 0.378, 0, 'AIR BERSIH', '#07698e')
  pipe(g, c, 0.094, [0, 1.545, 3.16], [0, 1.59, 3.85], [-0.774, 1.329, 3.907], [-0.831, 0.889, 3.898])
  rod(g, steel, [-0.818, 0.897, 3.898], [-0.839, 0.78, 3.898], 0.113, 24)
  ring(g, 0xc32a16, -0.364, 1.58, 3.999, 0.138, 0.02, 'z')
  rod(g, steel, [-0.364, 1.58, 3.8], [-0.364, 1.58, 4.01], 0.036)
}

// Crawler excavator. The upper works, first boom and dipper have separate
// pivots. Ram endpoints are evaluated in the frame of their parent link.
export function excavator(g, parts, tools) {
  const { box, part, rod, ring, pipe, put, egg } = tools
  const { profile, pin, plate } = fittings(tools)
  const c = paint(0xf4a510),
    steelTrack = metal(0x494441, 0.34, 0.67)
  const sides = [-1, 1]
  box(g, black, 0, 0.522, 0, 1.812, 0.45, 2.412, 0.085)
  rod(g, graphite, [0, 0.688, 0], [0, 1.052, 0], 0.91, 40)
  ring(g, steel, 0, 0.911, 0, 0.901, 0.035, 'y')
  // Continuous running gear. Both straights and ends use the same pitch.
  const span = 3.34,
    radius = 0.445,
    arc = PI * radius,
    length = 2 * (span + arc),
    count = 66
  const links = new T.InstancedMesh(new T.BoxGeometry(0.676, 0.079, 0.134), steelTrack, count * 2)
  const cleats = new T.InstancedMesh(
    new T.BoxGeometry(0.637, 0.033, 0.039),
    metal(0x736b60, 0.36, 0.55),
    count * 2,
  )
  for (const mesh of [links, cleats]) {
    g.add(mesh)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  const matrix = new T.Matrix4()
  let distance = 0
  parts.tracks = (d) => {
    distance = (distance + d + length) % length
    for (let i = 0; i < count; i++) {
      const l = ((i * length) / count + distance) % length
      let y, z, a
      if (l < span) {
        y = radius
        z = span / 2 - l
        a = 0
      } else if (l < span + arc) {
        a = -(l - span) / radius
        y = radius * cos(a)
        z = -span / 2 + radius * sin(a)
      } else if (l < 2 * span + arc) {
        y = -radius
        z = l - span - arc - span / 2
        a = -PI
      } else {
        a = -PI - (l - 2 * span - arc) / radius
        y = radius * cos(a)
        z = span / 2 + radius * sin(a)
      }
      matrix.makeRotationX(a)
      for (const s of sides) {
        const k = 2 * i + Number(s > 0)
        links.setMatrixAt(k, matrix.setPosition(s * 1.06, y + 0.52, z))
        cleats.setMatrixAt(k, matrix.setPosition(s * 1.06, y + 0.52 + 0.051 * cos(a), z + 0.051 * sin(a)))
      }
    }
    links.instanceMatrix.needsUpdate = cleats.instanceMatrix.needsUpdate = true
  }
  parts.tracks(0)
  for (const s of sides) {
    const x = s * 1.06
    box(g, graphite, x, 0.486, 0, 0.562, 0.36, 3.47, 0.079)
    for (const end of sides) {
      const z = 1.657 * end
      pin(g, black, x, 0.52, z, 0.59, 0.399, 36)
      pin(g, steelTrack, x, 0.52, z, 0.613, 0.33, 32)
      ring(g, steel, x + s * 0.303, 0.52, z, 0.319, 0.021)
      pin(g, c, x + s * 0.325, 0.52, z, 0.048, 0.166, 24)
      for (let j = 0; j < 10; j++) {
        const a = (j * PI) / 5
        pin(g, black, x + s * 0.312, 0.52 + 0.247 * sin(a), z + 0.247 * cos(a), 0.022, 0.049)
        pin(g, steel, x + s * 0.351, 0.52 + 0.127 * sin(a), z + 0.127 * cos(a), 0.019, 0.016, 6)
      }
    }
    for (let j = -3; j <= 3; j++) {
      const z = j * 0.374
      pin(g, black, x, 0.27, z, 0.614, 0.159, 18)
      pin(g, steelTrack, x + s * 0.311, 0.27, z, 0.05, 0.11, 16)
      pin(g, steel, x + s * 0.339, 0.27, z, 0.031, 0.042)
      box(g, steelTrack, x + s * 0.286, 0.536, z, 0.046, 0.21, 0.245, 0.016)
    }
    for (const z of [-0.847, 0.847]) pin(g, steelTrack, x, 0.816, z, 0.52, 0.117)
  }
  const base = (parts.base = put(g, new T.Group(), 0, 1, 0))
  box(base, black, 0, 0.154, 0.179, 2.911, 0.236, 3.562, 0.09)
  box(base, c, 0, 0.663, 1.139, 2.889, 1.077, 1.81, 0.322)
  box(base, graphite, 0, 0.796, 1.932, 2.571, 0.679, 0.25, 0.115)
  plate(base, 0, 0.825, 2.06, 1.787, 0.392, 0, 'S O L O    2 1 0', '#272c31')
  box(base, c, 0.885, 0.603, -0.132, 1.105, 0.89, 1.759, 0.12)
  for (const s of sides) {
    box(base, 0xb12815, 1.03 * s, 0.374, 1.984, 0.264, 0.11, 0.05, 0.024)
    box(base, graphite, 1.443 * s, 0.751, 1.055, 0.028, 0.735, 1.011, 0.012)
    for (let j = 0; j < 10; j++) box(base, 0x53595a, 1.464 * s, 0.468 + j * 0.061, 1.076, 0.023, 0.017, 0.839)
    plate(base, s * 1.461, 0.304, 1.051, 0.776, 0.156, (s * PI) / 2, 'HD   /   210', '#202328')
  }
  box(base, graphite, 0.223, 1.219, 0.99, 1.406, 0.105, 1.132, 0.047)
  for (let i = 0; i < 14; i++) box(base, steelTrack, 0.22, 1.275, 0.522 + i * 0.071, 1.233, 0.022, 0.031)
  pipe(
    base,
    black,
    0.069,
    [0.955, 1.122, 1.291],
    [0.955, 1.48, 1.291],
    [0.955, 1.632, 1.389],
    [0.955, 1.658, 1.527],
  )
  rod(base, steel, [0.954, 1.282, 1.292], [0.954, 1.501, 1.292], 0.077)
  pipe(
    base,
    graphite,
    0.029,
    [1.299, 1.028, -0.831],
    [1.299, 1.753, -0.783],
    [1.299, 1.774, 0.385],
    [1.299, 1.142, 0.543],
  )
  for (const z of [-0.724, -0.16, 0.386]) box(base, steel, 1.43, 0.509, z, 0.04, 0.119, 0.043)
  // Raked cabin with a separate roof, sliding window, grab rail and two joysticks.
  box(base, c, -0.845, 0.493, -0.671, 1.21, 0.653, 1.8, 0.07)
  box(base, graphite, -0.845, 2.397, -0.59, 1.269, 0.136, 1.671, 0.057)
  box(base, c, -0.845, 2.487, -0.61, 1.285, 0.082, 1.702, 0.029)
  box(base, black, -0.845, 2.534, -0.53, 0.811, 0.021, 0.973, 0.009)
  box(base, glass, -0.845, 1.578, -1.463, 1.103, 1.608, 0.017).rotation.x = 0.116
  box(base, glass, -0.845, 1.616, 0.148, 1.127, 1.451, 0.019)
  for (const x of [-1.423, -0.274]) {
    for (const z of [0.151, -0.339]) box(base, graphite, x, 1.603, z, 0.069, 1.52, 0.076)
    rod(base, black, [x, 0.773, -1.551], [x, 2.39, -1.376], 0.047)
    profile(
      base,
      glass,
      x,
      0.01,
      [
        [-1.541, 0.814],
        [0.139, 0.814],
        [0.139, 2.359],
        [-1.373, 2.359],
      ],
      0,
    )
    box(base, black, x, 1.307, -0.635, 0.058, 0.044, 1.638)
    box(base, black, x, 0.826, -0.669, 0.078, 0.071, 1.794)
  }
  for (const x of [-1.253, -0.452]) box(base, headlamp, x, 2.393, -1.445, 0.224, 0.112, 0.069, 0.028)
  rod(base, black, [-1.192, 0.831, -1.609], [-0.709, 1.873, -1.502], 0.017)
  rod(base, black, [-0.949, 1.42, -1.544], [-0.584, 2.127, -1.481], 0.019)
  box(base, graphite, -0.843, 1.026, -0.433, 0.674, 0.41, 0.739, 0.082)
  box(base, black, -0.843, 1.434, -0.153, 0.653, 0.964, 0.164, 0.064).rotation.x = 0.145
  for (const x of [-1.168, -0.515]) {
    box(base, black, x, 1.151, -0.69, 0.152, 0.147, 0.674, 0.051)
    rod(base, graphite, [x, 1.127, -0.941], [x, 1.426, -1.017], 0.021)
    egg(base, black, x, 1.431, -1.017, 0.043, 0.062, 0.049)
  }
  pipe(
    base,
    black,
    0.021,
    [-1.449, 0.568, -1.456],
    [-1.492, 0.647, -1.456],
    [-1.489, 1.55, -1.403],
    [-1.447, 1.612, -1.408],
  )
  plate(base, -1.455, 0.566, -0.627, 1.257, 0.252, -PI / 2, 'SURAKARTA', '#1f262c')
  const boom = (parts.boom = put(base, new T.Group(), 0.36, 0.73, -0.8))
  const stick = (parts.stick = put(boom, new T.Group(), 0, 3.25, -3.71))
  profile(
    boom,
    c,
    0,
    0.465,
    [
      [0.234, 0.03],
      [0.112, 0.424],
      [-1.22, 3.026],
      [-1.526, 3.428],
      [-1.868, 3.617],
      [-2.259, 3.653],
      [-3.742, 3.406],
      [-3.91, 3.244],
      [-3.77, 3.042],
      [-2.114, 2.932],
      [-1.863, 2.779],
      [-0.217, -0.078],
      [0.094, -0.172],
    ],
    0.036,
  )
  profile(
    stick,
    c,
    0,
    0.362,
    [
      [0.104, 0.493],
      [-0.252, 0.516],
      [-0.431, -0.026],
      [-0.549, -1.098],
      [-0.799, -2.99],
      [-0.485, -3.079],
      [-0.186, -1.362],
      [0.151, 0.098],
    ],
    0.025,
  )
  for (const s of sides) {
    plate(boom, s * 0.272, 3.288, -2.599, 1.334, 0.268, (s * PI) / 2, 'S O L O', '#282929')
    const x = s * 0.166
    pipe(
      boom,
      black,
      0.027,
      [x, 0.169, 0.157],
      [x, 2.592, -0.968],
      [x, 3.593, -1.64],
      [x, 3.732, -2.185],
      [x, 3.566, -3.386],
      [x, 3.314, -3.863],
    )
    for (const z of [-1.933, -2.33, -2.81, -3.17])
      box(boom, steel, x, 3.727 + (z + 2.19) * 0.126, z, 0.091, 0.078, 0.056)
    pipe(
      stick,
      black,
      0.024,
      [x, 0.17, -0.177],
      [x, -0.12, -0.866],
      [x, -0.716, -0.986],
      [x, -1.401, -1.109],
      [x, -2.462, -1.208],
    )
    rod(stick, c, [x, -0.234, -0.928], [x, -1.758, -1.138], 0.083)
    rod(stick, bright, [x, -1.758, -1.138], [x, -2.594, -1.198], 0.048)
    rod(stick, graphite, [x, -0.236, -0.92], [x, -0.16, -0.279], 0.064)
    rod(stick, steelTrack, [x, -2.586, -1.201], [x, -3.16, -0.948], 0.074)
    rod(stick, c, [x, -2.575, -1.199], [x, -2.828, -0.63], 0.068)
  }
  for (const [parent, y, z] of [
    [boom, 0, 0],
    [boom, 3.25, -3.71],
    [stick, -2.579, -1.199],
    [stick, -3, -0.642],
    [stick, -3.156, -0.952],
  ]) {
    pin(parent, graphite, 0, y, z, 0.579, 0.122, 28)
    pin(parent, steel, 0, y, z, 0.62, 0.075, 24)
    pin(parent, steelTrack, 0, y, z, 0.635, 0.043, 6)
  }
  // Fabricated open bucket. The shell follows a rolled back and a cutting lip.
  const bucket = (parts.bucket = put(stick, new T.Group(), 0, -3, -0.56))
  const shellRoot = put(bucket, new T.Group(), 0, 3, 0.56)
  const shell = [
    [-0.49, -2.919],
    [-0.864, -2.932],
    [-1.196, -3.083],
    [-1.339, -3.329],
    [-1.302, -3.596],
    [-1.112, -3.832],
    [-0.891, -3.922],
    [-0.191, -3.957],
  ]
  profile(
    shellRoot,
    steelTrack,
    0,
    1.298,
    [
      ...shell,
      ...shell
        .slice()
        .reverse()
        .map(([z, y], i) => [z + 0.07, y + (i < 4 ? 0.069 : -0.053)]),
    ],
    0.005,
  )
  for (const s of sides)
    profile(shellRoot, graphite, s * 0.632, 0.06, [...shell, [-0.326, -3.658], [-0.502, -3.306]], 0.018)
  for (let i = -2; i <= 2; i++) {
    profile(
      shellRoot,
      steel,
      i * 0.273,
      0.135,
      [
        [-0.534, -3.887],
        [-0.531, -3.963],
        [0.131, -3.979],
        [0.182, -3.957],
        [-0.111, -3.881],
      ],
      0.009,
    )
    pin(shellRoot, black, i * 0.273, -3.928, -0.243, 0.162, 0.026, 8)
  }
  for (const group of [shellRoot, stick, boom, base]) batch(group)
  // Leave the instanced shoes outside the rigid chassis batch.
  g.remove(links, cleats)
  batch(g)
  g.add(links, cleats)
  const pistons = []
  function ram(parent, mover, anchor, target, r) {
    const a = new T.Vector3(...anchor),
      b = new T.Vector3(...target)
    const tip = new T.Vector3(),
      mid = new T.Vector3(),
      cap = new T.Vector3()
    const tube = link(parent, rod, c, r),
      shaft = link(parent, rod, bright, r * 0.604)
    const joint = link(parent, rod, graphite, r * 1.134)
    pistons.push(() => {
      mover.updateMatrix()
      tip.copy(b).applyMatrix4(mover.matrix)
      const t = 1.13 / a.distanceTo(tip)
      mid.copy(a).lerp(tip, t)
      tube(a, mid)
      shaft(mid, tip)
      joint(mid, cap.copy(mid).lerp(tip, 0.062))
    })
  }
  for (const s of sides) ram(base, boom, [0.36 + s * 0.341, 0.377, -1.507], [s * 0.327, 1.796, -1.294], 0.112)
  ram(boom, stick, [0, 3.72, -1.958], [0, 0.433, -0.092], 0.102)
  parts.hydraulics = () => pistons.forEach((update) => update())
  parts.hydraulics()
}
