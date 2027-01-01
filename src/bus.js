import * as T from 'three'
import { batch } from './motor'
import { modelling } from './vehicles'
import { commuter, bake } from './railway'
import { busStops } from './bus-sim.mjs'
import { texture } from './world'

const { box, put, rod, label, blob } = modelling
const dark = 0x1e2b34,
  red = 0xc22823,
  white = 0xfff4dd,
  cyan = 0x16767d,
  gold = 0xffb32a,
  metal = 0x9da8a9
const sides = [-1, 1]
const glass = new T.MeshBasicMaterial({
  color: 0x70b3cc,
  transparent: true,
  opacity: 0.115,
  depthWrite: false,
})
const lamp = new T.MeshBasicMaterial({ color: 0xfffada })
const group = (parent, x = 0, y = 0, z = 0) => put(parent, new T.Group(), x, y, z)
const pane = (g, x, y, z, w, h, d) => (box(g, glass, x, y, z, w, h, d).castShadow = false)
export function transitBus(soft) {
  const g = new T.Group(),
    doors = [],
    wheels = []
  const brake = new T.MeshStandardMaterial({ color: red, emissive: 0xfe1915 })
  const shade = put(g, new T.Mesh(new T.PlaneGeometry(3.9, 10.2), blob), 0, 0.04, 0)
  shade.rotation.x = -Math.PI / 2
  box(g, dark, 0, 0.46, 0, 2.16, 0.27, 7.87, 0.087)
  box(g, 0x585f60, 0, 0.644, 0, 2.29, 0.152, 7.93)
  box(g, white, 0, 2.987, 0, 2.36, 0.225, 8.07, 0.092)
  box(g, metal, 0, 3.127, 0.42, 1.74, 0.137, 3, 0.062)
  for (const s of sides) {
    const x = 1.14 * s
    box(g, red, x, 2.735, 0, 0.085, 0.313, 7.96)
    box(g, dark, x, 2.57, 0, 0.089, 0.075, 7.86)
    box(g, lamp, s * 0.487, 2.858, 0, 0.115, 0.046, 7.46)
    const sections =
      s === 1
        ? [[-3.94, 3.94]]
        : [
            [-3.94, -3.435],
            [-2.365, 0.665],
            [1.735, 3.94],
          ]
    for (const [a, b] of sections) {
      const z = (a + b) / 2,
        d = b - a
      box(g, red, x, 0.835, z, 0.098, 0.939, d)
      box(g, gold, x, 1.136, z, 0.11, 0.088, d)
      box(g, white, x, 1.307, z, 0.091, 0.254, d)
      pane(g, x, 2, z, 0.016, 1.17, d)
      box(g, dark, x, 2.355, z, 0.076, 0.037, d)
      for (let k = 0; k <= Math.ceil(d / 1.31); k++)
        box(g, dark, x, 1.979, a + (d * k) / Math.ceil(d / 1.31), 0.097, 1.213, 0.067)
    }
    for (const z of [-2.02, 2.57]) {
      const wheel = group(g, s * 1.108, 0.443, z)
      for (const [r, d, c] of [
        [0.449, 0.139, 0x17191b],
        [0.271, 0.157, metal],
        [0.137, 0.171, dark],
      ])
        rod(wheel, c, [0, 0, 0], [d * s, 0, 0], r, 32)
      for (let j = 0; j < 8; j++) {
        const y = 0.182 * Math.cos((j * Math.PI) / 4),
          v = 0.182 * Math.sin((j * Math.PI) / 4)
        rod(wheel, dark, [s * 0.158, y, v], [s * 0.172, y, v], 0.028, 8)
      }
      batch(wheel)
      wheels.push(wheel)
    }
    for (const z of [-2.9, 1.2]) {
      const door = group(g, -1.208, 0, z + s * 0.266)
      box(door, dark, 0, 1.62, 0, 0.055, 1.92, 0.535)
      box(door, red, -0.01, 0.862, 0, 0.06, 0.39, 0.519)
      box(door, 0x48717b, 0, 1.822, 0, 0.068, 1.35, 0.427)
      box(door, gold, 0.046, 1.568, -s * 0.129, 0.032, 0.558, 0.046)
      if (s === 1) {
        box(g, gold, -1.118, 0.726, z, 0.103, 0.04, 1.055)
        box(g, metal, -1.262, 0.384, z, 0.27, 0.092, 1.064)
      }
      doors.push({ door, z, s })
    }
    for (const z of [-3.972, 3.972]) {
      if (s === 1) {
        box(g, red, 0, 0.805, z, 2.358, 0.856, 0.115, 0.038)
        box(g, white, 0, 1.247, z, 2.338, 0.131, 0.087)
        box(g, dark, 0, 2.734, z, 2.328, 0.453, 0.09)
        box(g, gold, 0, 0.543, z * 1.017, 0.458, 0.122, 0.041, 0.017)
      }
      box(g, dark, s * 1.102, 1.966, z, 0.127, 1.661, 0.12)
      box(g, z > 0 ? brake : lamp, s * 0.842, 0.941, z * 1.017, 0.447, 0.135, 0.04, 0.012)
    }
    rod(g, dark, [s * 1.096, 2.6, -3.92], [s * 1.371, 2.54, -4.164], 0.043)
    box(g, dark, s * 1.371, 2.313, -4.164, 0.202, 0.531, 0.128, 0.06)
    box(g, metal, s * 1.371, 2.313, -4.093, 0.163, 0.475, 0.023, 0.011)
    // Low floor with a clear aisle and unobstructed door wells.
    for (const z of [-1.64, -0.76, 0.12, 1.994, 2.879]) {
      const x = s * 0.797
      box(g, cyan, x, 1.146, z, 0.512, 0.133, 0.459, 0.048)
      box(g, cyan, x, 1.488, z + 0.202, 0.515, 0.689, 0.121, 0.05)
      box(g, dark, x, 0.91, z, 0.122, 0.366, 0.127)
      box(g, white, x, 1.761, z + 0.201, 0.514, 0.068, 0.124, 0.02)
      rod(g, gold, [s * 0.513, 0.72, z + 0.251], [s * 0.513, 2.88, z + 0.251], 0.019)
      if ((s > 0 && z === 0.12) || (s < 0 && z === 2.879)) {
        const person = commuter(g, s > 0 ? 0x9e4532 : 0x475095, true)
        person.body.position.set(x, 0.722, z - 0.027)
        bake(g, person.body)
      }
    }
    rod(g, gold, [s * 0.332, 2.675, -2.421], [s * 0.332, 2.675, 3.5], 0.027)
    for (let j = 0; j < 8; j++) {
      const z = -2.16 + j * 0.728
      for (const a of sides)
        rod(g, dark, [s * 0.332, 2.675, z], [s * 0.332, 2.386, z + a * 0.081], 0.014)
      rod(g, gold, [s * 0.332, 2.386, z - 0.085], [s * 0.332, 2.386, z + 0.085], 0.023)
    }
    label(g, 'BATIK SOLO TRANS', s * 1.195, 0.913, -0.67, 1.965, 0.335, '#af1a1a').rotation.y =
      (s * Math.PI) / 2
  }
  for (const s of sides) pane(g, 0, 1.914, s * 3.965, 2.15, 1.242, 0.012)
  label(g, '01    GLADAG', 0, 2.738, -4.024, 1.733, 0.336, '#101818', '#ffbe35').rotation.y = Math.PI
  label(g, 'BATIK SOLO TRANS', 0, 2.738, 4.024, 1.792, 0.333, '#2c1916')
  for (let i = 0; i < 4; i++) box(g, dark, 0, 0.73 + 0.075 * i, -4.045, 0.95, 0.047, 0.02)
  // Right-hand driving position and instruments.
  box(g, dark, 0.518, 1.293, -3.691, 1.231, 0.416, 0.552, 0.082)
  box(g, dark, 0.531, 1.17, -2.908, 0.534, 0.14, 0.5, 0.052)
  box(g, dark, 0.531, 1.567, -2.652, 0.518, 0.817, 0.114, 0.04)
  rod(g, dark, [0.527, 1.09, -3.58], [0.527, 1.41, -3.332], 0.058)
  const rim = put(
    g,
    new T.Mesh(new T.TorusGeometry(0.226, 0.021, 8, 36), new T.MeshStandardMaterial({ color: dark })),
    0.527,
    1.41,
    -3.331,
  )
  rim.rotation.x = -0.751
  rod(g, dark, [0.308, 1.41, -3.331], [0.746, 1.41, -3.331], 0.031)
  const dial = texture(384, 128, () => {})
  box(g, dark, 0.528, 1.533, -3.738, 0.557, 0.233, 0.064, 0.02).rotation.x = -0.76
  const screen = put(
    g,
    new T.Mesh(new T.PlaneGeometry(0.514, 0.171), new T.MeshBasicMaterial({ map: dial })),
    0.528,
    1.588,
    -3.658,
  )
  screen.rotation.x = -0.76
  const driver = commuter(g, 0x306183, true)
  driver.body.position.set(0.531, 0.734, -2.985)
  const exchange = [commuter(g, 0x923049, false), commuter(g, 0x4272a1, false)]
  const rider = commuter(g, 0x4272a1, true)
  rider.body.position.set(-0.796, 0.724, -1.658)
  batch(g)
  if (soft) g.traverse((obj) => (obj.castShadow = false))
  let previous = ''
  function draw(service, cam, view, yaw, pitch, zoom) {
    const { speed, door, current, dwell, role, next } = service
    for (const { door: panel, z, s } of doors) panel.position.z = z + s * (0.266 + 0.511 * door)
    for (const wheel of wheels) wheel.rotation.x = -service.car.X / 0.443
    driver.body.visible = !(role && view === 0)
    rider.body.visible = (!current || dwell >= 6) && !!next
    for (const [i, passenger] of exchange.entries()) {
      const t = (dwell - 1 - 2.5 * i) / 2.5
      const visible = current && t >= 0 && t < 1 && (i ? !!next : current !== busStops[0])
      passenger.body.visible = !!visible
      if (!visible) continue
      const f = i ? 1 - t : t
      const u = -0.08 - f * 2.58
      passenger.body.position.set(u, 0.72 - 0.68 * T.MathUtils.smoothstep(f, 0.35, 0.61), i ? -2.9 : 1.2)
      passenger.body.rotation.y = i ? -Math.PI / 2 : Math.PI / 2
      passenger.walk(t * 13)
    }
    if (!role) return
    const value = Math.round(speed * 3.6) + ' km/h    ' + (next?.name ?? 'Gladag')
    if (value !== previous) {
      previous = value
      const c = dial.image.getContext('2d')
      c.fillStyle = '#0c1a21'
      c.fillRect(0, 0, 384, 128)
      c.textAlign = 'center'
      c.fillStyle = '#fbd14c'
      c.font = 'bold 29px Arial'
      c.fillText('01   •   BATIK SOLO TRANS', 192, 42)
      c.fillStyle = '#e0fff4'
      c.font = 'bold 43px Arial'
      c.fillText(value, 192, 99, 352)
      dial.needsUpdate = true
    }
    const [px, py, pz, tx, ty, tz] = [
      [0.533, 1.945, -2.799, 0.53, 1.42, -4.973],
      [-0.18, 2.018, 3.31, 0.05, 1.628, -2.8],
      [-5.4, 4.15, -7.86, 0, 1.51, 0],
      [-0.82, 1.974, 0.303, -2.82, 1.68, -0.648],
    ][view]
    const target = new T.Vector3(tx, ty, tz)
    const offset = new T.Vector3(px, py, pz).sub(target)
    if (view === 2) offset.applyAxisAngle(new T.Vector3(0, 1, 0), yaw).multiplyScalar(zoom)
    cam.position.copy(g.localToWorld(target.clone().add(offset)))
    cam.lookAt(g.localToWorld(target))
    if (view !== 2) cam.rotateY(yaw)
    cam.rotateX(-pitch)
  }
  return { g, brake, draw }
}
