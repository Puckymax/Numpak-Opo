import * as T from 'three'
import { texture } from './world'
import { trailIndicator, trailRevs } from './sfx.mjs'
import { suspension } from './trail-motion.mjs'

const { sin, cos, PI } = Math
const ink = 0x151921,
  blue = 0x11274b,
  alloy = 0xc3cad1,
  iron = 0x545863,
  gold = 0xe0a13a
const white = 0xf5f5ed,
  sides = [-1, 1],
  axle = 0.715
const bolt = 0x949da8

// Merapi 125. Front is -Z. The two hubs rotate separately from the brakes.
// A 21 inch front rim and 18 inch rear carry different carcasses and gearing.
export function trail(g, brake, wheels, parts, kit) {
  const {
    put,
    part,
    box,
    rod,
    ring,
    pipe,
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
  const group = (parent) => put(parent, new T.Group(), 0, 0, 0)
  const frame = group(g),
    steering = (parts.fork = put(g, new T.Group(), 0, 0, -axle))
  const lower = put(steering, new T.Group(), 0, 0, axle)
  const upper = group(lower)
  const spring = suspension()
  const rubber = new T.MeshStandardMaterial({ color: 0x191b22, roughness: 0.93, side: T.DoubleSide })
  const pearl = new T.MeshStandardMaterial({ color: white, roughness: 0.35, side: T.DoubleSide })
  const lamp = (parts.headlight = new T.MeshStandardMaterial({
    color: 0xeaf5ff,
    emissive: 0xe8f6ff,
    emissiveIntensity: 0.62,
  }))
  for (const front of [true, false]) {
    const z = front ? -axle : axle,
      r = front ? 0.351 : 0.334,
      rim = front ? 0.267 : 0.229
    const hub = put(front ? lower : g, new T.Group(), 0, r, z)
    hub.userData.radius = r
    wheels.push(hub)
    const w = front ? 0.043 : 0.058
    surface(hub, tire, 14, 56, (u, v) => {
      const a = u * PI * 2,
        b = v * PI * 2
      const d = rim + (r - rim - 0.014) * (0.46 + 0.54 * cos(b))
      return [w * sin(b), d * cos(a), d * sin(a)]
    })
    // Staggered blocks: taper the shoulders towards the sidewalls.
    for (let j = 0; j < 48; j++) {
      for (const t of [-1, 0, 1]) {
        const a = ((j + (t ? 0.5 : 0)) * PI) / 24
        const d = r - (t ? 0.033 : 0.024)
        const block = box(
          hub,
          0x202126,
          t * w * 0.68,
          d * cos(a),
          d * sin(a),
          w * 0.67,
          0.039,
          j % 2 ? 0.025 : 0.03,
        )
        block.rotation.set(a, t * 0.15, -t * 0.46, 'XYZ')
      }
    }
    disk(hub, iron, 0, 0, 0, 0.034, 0.129)
    for (const s of sides) {
      ring(hub, ink, s * 0.014, 0, 0, rim - 0.007, 0.016)
      ring(hub, alloy, s * 0.029, 0, 0, rim - 0.008, 0.003)
      ring(hub, paint, s * 0.03, 0, 0, rim - 0.015, 0.0027)
      disk(hub, paint, s * 0.045, 0, 0, 0.046, 0.014)
      disk(hub, steel, s * 0.071, 0, 0, 0.019, 0.044)
      for (let i = 0; i < 18; i++) {
        const a = ((2 * i + (s > 0 ? 1 : 0)) * PI) / 18,
          b = a + (i % 2 ? 1 : -1) * 1.14
        rod(
          hub,
          alloy,
          [s * 0.05, 0.04 * cos(b), 0.04 * sin(b)],
          [s * 0.012, (rim - 0.019) * cos(a), (rim - 0.019) * sin(a)],
          0.002,
          5,
        )
      }
    }
    const x = front ? -0.063 : 0.063,
      dr = front ? 0.121 : 0.106
    ring(hub, alloy, x, 0, 0, dr - 0.01, 0.012)
    ring(hub, steel, x, 0, 0, dr - 0.022, 0.006)
    for (let i = 0; i < 30; i++) {
      const a = (i * PI) / 15
      disk(hub, ink, x, (dr - 0.01) * cos(a), (dr - 0.01) * sin(a), 0.004, 0.025)
      if (i % 5 === 0) {
        rod(
          hub,
          iron,
          [x, 0.028 * cos(a), 0.028 * sin(a)],
          [x, (dr - 0.022) * cos(a + 0.31), (dr - 0.022) * sin(a + 0.31)],
          0.011,
          7,
        )
        disk(hub, alloy, x, 0.056 * cos(a), 0.056 * sin(a), 0.006, 0.027)
      }
    }
    if (!front) {
      ring(hub, gold, -0.071, 0, 0, 0.106, 0.009)
      for (let i = 0; i < 42; i++) {
        const a = (i * PI) / 21
        box(hub, iron, -0.071, 0.114 * cos(a), 0.114 * sin(a), 0.011, 0.013, 0.008).rotation.x = a
        if (i % 7 === 0) rod(hub, alloy, [-0.071, 0, 0], [-0.071, 0.102 * cos(a), 0.102 * sin(a)], 0.009)
      }
    }
    merge(hub)
  }
  // Swing arm and chain pivot at the countershaft.
  const arm = put(g, new T.Group(), 0, 0.445, 0.107)
  const swing = put(arm, new T.Group(), 0, -0.445, -0.107)
  for (const s of sides) {
    box(swing, alloy, s * 0.111, 0.39, 0.409, 0.042, 0.071, 0.632, 0.011).rotation.x = 0.18
    disk(swing, iron, s * 0.121, 0.334, axle, 0.032, 0.058)
    disk(swing, steel, s * 0.149, 0.334, axle, 0.018, 0.014)
    disk(frame, iron, s * 0.144, 0.445, 0.107, 0.024, 0.032)
    box(frame, ink, s * 0.211, 0.365, 0.112, 0.121, 0.024, 0.055)
    for (let i = 0; i < 6; i++) box(frame, bolt, s * (0.159 + i * 0.02), 0.38, 0.112, 0.008, 0.012, 0.052)
  }
  box(swing, iron, 0.069, 0.423, 0.67, 0.054, 0.074, 0.097, 0.012)
  for (const sign of sides) {
    const start = 0.447 + sign * 0.046,
      end = 0.334 + sign * 0.111
    rod(swing, ink, [-0.071, start, 0.069], [-0.071, end, axle], 0.011)
    for (let i = 0; i < 36; i++)
      disk(swing, gold, -0.071, start + ((end - start) * i) / 36, 0.069 + (i * 0.646) / 36, 0.005, 0.026)
  }
  box(swing, ink, -0.11, 0.489, 0.413, 0.057, 0.028, 0.401, 0.008).rotation.x = 0.105
  merge(swing)
  const coil = []
  for (let j = 0; j <= 96; j++) {
    const a = (j * PI) / 6
    coil.push(new T.Vector3(0.044 * cos(a), 0.45 + (0.32 * j) / 96, 0.332 - (0.15 * j) / 96 + 0.044 * sin(a)))
  }
  part(frame, new T.TubeGeometry(new T.CatmullRomCurve3(coil), 96, 0.009, 6), 0xfbb12c, 0, 0, 0)
  rod(frame, steel, [0, 0.426, 0.344], [0, 0.79, 0.175], 0.022)
  // Twin cradle, subframe, radiator louvers and sump guard.
  for (const s of sides) {
    const x = s * 0.103
    pipe(
      frame,
      paint,
      0.023,
      [x * 0.49, 0.95, -0.407],
      [x, 0.578, -0.283],
      [x, 0.31, -0.196],
      [x, 0.304, 0.095],
      [x, 0.565, 0.119],
      [x, 0.819, 0.011],
      [x * 0.49, 0.95, -0.407],
    )
    rod(frame, paint, [x, 0.432, 0.133], [x, 0.879, 0.63], 0.017)
    rod(frame, paint, [x, 0.785, 0.053], [x, 0.919, 0.717], 0.017)
    rod(frame, steel, [x, 0.447, 0.103], [x, 0.751, 0.076], 0.021)
    box(frame, ink, s * 0.099, 0.715, -0.297, 0.105, 0.264, 0.066, 0.008).rotation.x = 0.38
    for (let i = 0; i < 11; i++)
      box(frame, iron, s * 0.099, 0.616 + i * 0.021, -0.296 - i * 0.0084, 0.103, 0.008, 0.042).rotation.x =
        0.38
    pipe(frame, ink, 0.014, [x, 0.574, -0.249], [x, 0.529, -0.207], [x, 0.504, -0.142])
  }
  box(frame, alloy, 0, 0.292, -0.058, 0.256, 0.023, 0.285, 0.009)
  box(frame, iron, 0, 0.343, -0.227, 0.242, 0.03, 0.12).rotation.x = 0.87
  // Cast crankcases, inspection covers, barrel, carburettor and ignition lead.
  box(frame, iron, 0, 0.439, -0.021, 0.246, 0.202, 0.256, 0.05)
  disk(frame, alloy, 0, 0.445, -0.079, 0.119, 0.281)
  for (const s of sides) {
    disk(frame, iron, s * 0.145, 0.45, -0.077, 0.097, 0.021)
    disk(frame, bolt, s * 0.156, 0.45, -0.077, 0.075, 0.011)
    disk(frame, iron, s * 0.159, 0.45, -0.077, 0.058, 0.011)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      disk(frame, steel, s * 0.157, 0.45 + 0.088 * cos(a), -0.077 + 0.088 * sin(a), 0.006, 0.016)
    }
    const badge = label(frame, 'M 125', s * 0.166, 0.449, -0.077, 0.088, 0.025, '#373c47', '#e9edef')
    badge.rotation.y = (s * PI) / 2
  }
  for (let i = 0; i < 8; i++)
    box(
      frame,
      i % 2 ? iron : bolt,
      0,
      0.554 + 0.017 * i,
      -0.125 - 0.005 * i,
      i % 2 ? 0.161 : 0.193,
      0.016,
      0.155,
      0.004,
    ).rotation.x = 0.27
  box(frame, alloy, 0, 0.685, -0.165, 0.176, 0.041, 0.158, 0.009).rotation.x = 0.27
  pipe(frame, ink, 0.012, [0, 0.698, -0.174], [0.034, 0.772, -0.177], [0.072, 0.754, -0.042])
  rod(frame, iron, [0, 0.612, -0.049], [0, 0.648, 0.145], 0.048)
  box(frame, alloy, 0, 0.621, 0.037, 0.129, 0.132, 0.079, 0.023)
  pipe(frame, steel, 0.012, [-0.163, 0.43, 0.016], [-0.181, 0.396, -0.053], [-0.246, 0.396, -0.053])
  // Welded two-stroke expansion chamber and upswept silencer.
  const bends = [
    [0, 0.609, -0.212],
    [0.052, 0.541, -0.305],
    [0.144, 0.467, -0.279],
    [0.176, 0.487, -0.179],
    [0.164, 0.558, -0.008],
    [0.129, 0.645, 0.139],
    [0.157, 0.711, 0.329],
    [0.179, 0.761, 0.506],
  ]
  const sizes = [0.021, 0.038, 0.069, 0.086, 0.067, 0.039, 0.021, 0.022]
  const path = new T.CatmullRomCurve3(bends.map((p) => new T.Vector3(...p)))
  const basis = path.computeFrenetFrames(56, false)
  const radius = (t) => {
    const f = t * 7,
      i = Math.min(6, Math.floor(f))
    return T.MathUtils.lerp(sizes[i], sizes[i + 1], f - i)
  }
  const exhaust = new T.MeshStandardMaterial({ color: 0x978376, metalness: 0.77, roughness: 0.32 })
  surface(frame, exhaust, 56, 24, (u, t) => {
    const a = u * PI * 2,
      i = Math.round(t * 56)
    const normal = basis.normals[i],
      binormal = basis.binormals[i]
    return path
      .getPointAt(t)
      .addScaledVector(normal, cos(a) * radius(t))
      .addScaledVector(binormal, sin(a) * radius(t))
      .toArray()
  })
  for (const i of [6, 10, 14, 18, 22, 26, 30, 35, 40, 46]) {
    const t = i / 56
    const seam = ring(frame, 0x635345, ...path.getPointAt(t).toArray(), radius(t), 0.0021)
    seam.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), basis.tangents[i])
  }
  rod(frame, ink, [0.18, 0.747, 0.458], [0.18, 0.903, 0.922], 0.057, 20)
  rod(frame, alloy, [0.18, 0.754, 0.473], [0.18, 0.895, 0.897], 0.059, 20)
  rod(frame, ink, [0.18, 0.897, 0.89], [0.18, 0.92, 0.959], 0.024, 16)
  for (const t of [0.3, 0.8])
    rod(
      frame,
      iron,
      [0.18, 0.754 + 0.14 * t, 0.473 + 0.424 * t],
      [0.18, 0.76 + 0.14 * t, 0.49 + 0.424 * t],
      0.061,
    )
  // Narrow fuel tank, high tail and ribbed gripper saddle.
  loft(
    frame,
    paint,
    [
      [-0.412, 0.902, 0.034, 0.061],
      [-0.303, 0.864, 0.137, 0.14],
      [-0.208, 0.883, 0.153, 0.155],
      [-0.088, 0.846, 0.124, 0.12],
      [0.045, 0.808, 0.119, 0.079],
      [0.203, 0.795, 0.095, 0.055],
    ],
    0.65,
  )
  loft(
    frame,
    paint,
    [
      [0.163, 0.832, 0.12, 0.082],
      [0.346, 0.842, 0.138, 0.077],
      [0.594, 0.904, 0.133, 0.05],
      [0.81, 0.956, 0.117, 0.033],
      [0.981, 0.987, 0.079, 0.019],
      [1.01, 0.985, 0.012, 0.009],
    ],
    0.68,
  )
  loft(
    frame,
    rubber,
    [
      [-0.168, 0.982, 0.069, 0.034],
      [-0.079, 0.946, 0.116, 0.058],
      [0.129, 0.901, 0.132, 0.061],
      [0.326, 0.918, 0.139, 0.062],
      [0.546, 0.952, 0.126, 0.044],
      [0.697, 0.972, 0.104, 0.028],
      [0.729, 0.972, 0.015, 0.011],
    ],
    0.62,
  )
  for (let i = 0; i < 8; i++) {
    const z = 0.16 + i * 0.061
    box(frame, 0x35363a, 0, 0.961 + (z - 0.11) * 0.086, z, 0.218, 0.008, 0.014, 0.003).rotation.x = -0.092
  }
  const cap = group(frame)
  rod(cap, ink, [0, 1.01, -0.236], [0, 1.063, -0.236], 0.052, 16)
  pipe(cap, ink, 0.009, [0, 1.063, -0.236], [0, 1.122, -0.282], [0, 1.106, -0.41])
  merge(cap)
  parts.filler = {
    side: 0,
    back: -0.236,
    height: 1.032,
    tilt: 0.61,
    open(v) {
      cap.visible = !v
    },
    get exposed() {
      return !cap.visible
    },
  }
  rod(frame, steel, [0, 1.003, -0.236], [0, 1.032, -0.236], 0.045, 20)
  // Each graphic is mapped to a shaped side cover. Keep type facing forward
  // on both sides without mirroring its lettering.
  for (const rear of [false, true]) {
    const map = texture(768, 384, (c) => {
      c.fillStyle = rear ? '#f7f8f1' : '#ff5806'
      c.fillRect(0, 0, 768, 384)
      const stripe = (color, points) => {
        c.fillStyle = color
        c.beginPath()
        points.forEach(([x, y]) => c.lineTo(x, y))
        c.closePath()
        c.fill()
      }
      stripe('#11284a', [
        [0, 0],
        [151, 0],
        [738, 174],
        [136, 381],
        [0, 322],
      ])
      stripe('#0e1831', [
        [0, 184],
        [716, 177],
        [100, 227],
        [0, 343],
      ])
      stripe('#ff6806', [
        [0, 312],
        [684, 201],
        [185, 334],
        [0, 350],
      ])
      stripe('#ffd927', [
        [0, 282],
        [525, 212],
        [0, 304],
      ])
      c.save()
      c.translate(rear ? 330 : 365, 179)
      c.transform(1, -0.09, -0.21, 1, 0, 0)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.font = rear ? 'italic 900 204px Arial' : 'italic 900 106px Arial'
      c.fillText(rear ? '27' : 'MERAPI', 0, 42, rear ? 285 : 440)
      c.restore()
      if (!rear) {
        c.font = 'bold italic 48px Arial'
        c.fillStyle = '#162341'
        c.fillText('125', 410, 292)
      }
    })
    const finish = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.32 })
    for (const s of sides) {
      const points = rear
        ? [
            [0.103, 0.883],
            [0.371, 0.905],
            [0.806, 0.963],
            [0.711, 0.851],
            [0.343, 0.706],
            [0.179, 0.667],
          ]
        : [
            [-0.43, 0.96],
            [-0.23, 0.98],
            [0.088, 0.853],
            [0.043, 0.779],
            [-0.21, 0.703],
            [-0.354, 0.624],
            [-0.318, 0.796],
          ]
      const geo = new T.BufferGeometry(),
        xyz = [],
        uv = []
      for (const [z, y] of points) {
        xyz.push(s * (rear ? 0.171 - 0.062 * (z - 0.1) : 0.17 - 0.028 * (z + 0.22)), y, z)
        uv.push(
          0.5 - s * ((z - (rear ? 0.103 : -0.43)) / (rear ? 0.703 : 0.518) - 0.5),
          (y - (rear ? 0.667 : 0.624)) / (rear ? 0.296 : 0.356),
        )
      }
      geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setIndex(
        T.ShapeUtils.triangulateShape(
          points.map((p) => new T.Vector2(...p)),
          [],
        ).flat(),
      )
      geo.computeVertexNormals()
      part(frame, geo, finish, 0, 0, 0)
      disk(
        frame,
        steel,
        s * (rear ? 0.171 : 0.169),
        rear ? 0.804 : 0.837,
        rear ? 0.176 : -0.018,
        0.009,
        0.013,
      )
    }
  }
  box(frame, ink, 0, 0.901, 0.917, 0.157, 0.046, 0.155, 0.014)
  box(frame, brake, 0, 0.944, 0.952, 0.145, 0.037, 0.056, 0.012)
  box(frame, ink, 0, 0.826, 0.968, 0.183, 0.191, 0.027, 0.008).rotation.x = -0.45
  label(frame, 'AD 7125 MR', 0, 0.845, 0.977, 0.239, 0.068).rotation.x = -0.45
  // Long inverted fork, fork protectors and front mudguard.
  for (const s of sides) {
    const x = s * 0.099
    rod(lower, steel, [x, 0.346, -axle], [x, 0.85, -0.537], 0.023, 18)
    rod(upper, gold, [x, 0.651, -0.61], [x, 1.111, -0.447], 0.032, 20)
    for (const t of [0, 0.074, 0.29, 0.418])
      rod(upper, iron, [x, 0.654 + t, -0.61 + t * 0.354], [x, 0.677 + t, -0.602 + t * 0.354], 0.035)
    box(lower, pearl, x, 0.501, -0.696, 0.084, 0.312, 0.054, 0.016).rotation.x = 0.34
    box(lower, blue, x, 0.478, -0.733, 0.058, 0.165, 0.014, 0.004).rotation.x = 0.34
    disk(lower, alloy, x, 0.351, -axle, 0.036, 0.059)
    disk(lower, iron, s * 0.131, 0.351, -axle, 0.016, 0.012)
    pipe(
      upper,
      ink,
      0.009,
      [x, 1.123, -0.433],
      [x * 1.31, 0.897, -0.54],
      [x * 1.4, 0.667, -0.589],
      [x, 0.449, -0.616],
    )
    for (const rear of [false, true]) {
      const p = rear ? frame : upper,
        y = rear ? 0.887 : 1.01,
        z = rear ? 0.904 : -0.558
      rod(p, ink, [s * 0.077, y, z], [s * 0.201, y, z], 0.014)
      box(p, 0xff8b03, s * 0.191, y, z, 0.063, 0.034, 0.049, 0.014)
    }
  }
  box(lower, 0x46494e, -0.065, 0.429, -0.637, 0.057, 0.077, 0.082, 0.01)
  for (const y of [0.89, 1.076])
    box(upper, iron, 0, y, -0.525 + (y - 0.89) * 0.348, 0.275, 0.053, 0.087, 0.018)
  loft(
    upper,
    paint,
    [
      [-1.083, 0.927, 0.024, 0.009],
      [-1.059, 0.917, 0.084, 0.019],
      [-0.926, 0.884, 0.099, 0.025],
      [-0.739, 0.877, 0.083, 0.034],
      [-0.541, 0.835, 0.089, 0.028],
      [-0.417, 0.774, 0.064, 0.013],
    ],
    0.67,
  )
  loft(
    upper,
    pearl,
    [
      [-0.656, 0.984, 0.084, 0.083],
      [-0.604, 1.013, 0.124, 0.119],
      [-0.542, 1.04, 0.146, 0.124],
      [-0.501, 1.065, 0.105, 0.068],
    ],
    0.66,
  )
  box(upper, ink, 0, 0.991, -0.661, 0.177, 0.133, 0.041, 0.02).rotation.x = 0.21
  box(upper, lamp, 0, 0.988, -0.686, 0.15, 0.097, 0.019, 0.008).rotation.x = 0.21
  for (const y of [0.969, 1.002]) box(upper, iron, 0, y, -0.699, 0.147, 0.005, 0.006)
  box(upper, paint, 0, 1.125, -0.586, 0.264, 0.059, 0.089, 0.016).rotation.x = 0.29
  label(upper, 'AD 7125 MR', 0, 1.112, -0.644, 0.218, 0.053).rotation.y = PI
  for (const s of sides) {
    pipe(
      upper,
      iron,
      0.016,
      [0, 1.133, -0.417],
      [s * 0.14, 1.132, -0.42],
      [s * 0.23, 1.178, -0.437],
      [s * 0.402, 1.178, -0.432],
    )
    rod(upper, ink, [s * 0.289, 1.178, -0.432], [s * 0.404, 1.178, -0.432], 0.023)
    box(upper, iron, s * 0.284, 1.181, -0.44, 0.062, 0.055, 0.067, 0.009)
    rod(upper, steel, [s * 0.257, 1.18, -0.482], [s * 0.398, 1.17, -0.497], 0.009)
    pipe(
      upper,
      paint,
      0.025,
      [s * 0.233, 1.17, -0.468],
      [s * 0.309, 1.17, -0.539],
      [s * 0.402, 1.17, -0.53],
      [s * 0.426, 1.17, -0.434],
    )
    box(upper, paint, s * 0.337, 1.18, -0.54, 0.185, 0.087, 0.034, 0.016).rotation.y = -s * 0.19
    box(upper, white, s * 0.337, 1.19, -0.56, 0.121, 0.022, 0.007).rotation.y = -s * 0.19
    rod(upper, ink, [s * 0.246, 1.19, -0.439], [s * 0.35, 1.349, -0.525], 0.009)
    egg(upper, ink, s * 0.354, 1.35, -0.527, 0.085, 0.054, 0.025)
    egg(upper, steel, s * 0.354, 1.35, -0.516, 0.079, 0.049, 0.019)
    pipe(
      upper,
      ink,
      0.007,
      [s * 0.25, 1.18, -0.46],
      [s * 0.163, 1.225, -0.534],
      [s * 0.049, 1.213, -0.54],
      [0, 0.871, -0.371],
    )
  }
  const display = texture(512, 240, () => {})
  box(upper, ink, 0, 1.196, -0.468, 0.235, 0.13, 0.066, 0.015).rotation.x = -0.6
  part(
    upper,
    new T.PlaneGeometry(0.206, 0.096),
    new T.MeshBasicMaterial({ map: display }),
    0,
    1.218,
    -0.437,
  ).rotation.x = -0.6
  const ctx = display.image.getContext('2d')
  let last
  parts.gauge = (speed) => {
    const km = Math.floor(Math.abs(speed) * 3.6),
      gear = trailIndicator(speed)
    const n = Math.floor(trailRevs(speed) * 22)
    const key = gear + '/' + km + '/' + n
    if (last === key) return
    last = key
    ctx.fillStyle = '#101827'
    ctx.fillRect(0, 0, 512, 240)
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = i >= n ? '#303745' : i > 17 ? '#ff5114' : '#ffbc32'
      ctx.fillRect(16 + i * 22, 50 - i * 1.34, 17, 13 + i * 1.34)
    }
    ctx.textAlign = 'right'
    ctx.fillStyle = '#faf8f1'
    ctx.font = 'italic bold 156px Arial'
    ctx.fillText(km, 329, 189)
    ctx.font = 'bold 32px Arial'
    ctx.fillStyle = '#dce5ed'
    ctx.fillText('KM/H', 325, 226)
    ctx.fillStyle = gear === 'N' ? '#62f1a6' : '#ff7133'
    ctx.fillRect(364, 80, 125, 144)
    ctx.fillStyle = '#101827'
    ctx.textAlign = 'center'
    ctx.font = 'bold 136px Arial'
    ctx.fillText(gear, 426, 201)
    display.needsUpdate = true
  }
  parts.gauge(0)
  merge(frame)
  merge(upper)
  merge(lower)
  parts.grip = [0.35, 1.178, -0.432]
  parts.sliders = upper
  parts.chassis = frame
  parts.travel = (dt, a) => {
    const dive = spring(dt, a)
    frame.rotation.x = (-dive * 1.5) / (2 * axle)
    frame.position.y = -dive * 0.25
    upper.position.set(0, -dive, -dive * 0.354)
    arm.position.y = 0.445 + dive * 0.37
    arm.rotation.x = (dive * 0.37) / 0.608
    return dive
  }
}
