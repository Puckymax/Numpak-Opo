import * as T from 'three'
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js'
import { texture } from './world'
import { batch } from './motor'
import { pedals, link } from './riders.mjs'

const red = 0xa6131b,
  green = 0x006957,
  gold = 0xffb837,
  cream = 0xffefbc,
  iron = 0x172423,
  chrome = 0xc0c8bf

// Original painted panel: sunset, volcanic peaks, rice fields and coconut palms.
function landscape() {
  const map = texture(768, 256, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 256)
    for (const [k, v] of [
      [0, '#117099'],
      [0.45, '#ffcc65'],
      [0.72, '#f07a35'],
      [1, '#165248'],
    ])
      sky.addColorStop(k, v)
    c.fillStyle = sky
    c.fillRect(0, 0, 768, 256)
    c.fillStyle = '#fff3bb'
    c.beginPath()
    c.arc(432, 106, 59, 0, 2 * Math.PI)
    c.fill()
    for (const [i, col] of ['#4e7784', '#195c63', '#498246', '#c5ac37', '#155641'].entries()) {
      c.fillStyle = col
      c.beginPath()
      for (let x = 0; x <= 768; x += 4) {
        const peak = Math.max(0, 1 - Math.abs(x - 266 - i * 249) / 212)
        c.lineTo(
          x,
          141 +
            i * 20 -
            (i < 2 ? peak * 95 : 0) +
            Math.sin(0.019 * x + i * 2) * 11 +
            Math.sin(0.092 * x) * 2,
        )
      }
      c.lineTo(768, 256)
      c.lineTo(0, 256)
      c.fill()
    }
    c.strokeStyle = '#143b30'
    for (const [x, y, d] of [
      [105, 62, -1],
      [688, 81, 1],
      [633, 122, 1],
    ]) {
      c.lineWidth = 10
      c.beginPath()
      c.moveTo(x + d * 46, 237)
      c.quadraticCurveTo(x, 147, x, y)
      c.stroke()
      for (let j = -3; j <= 3; j++) {
        c.lineWidth = 9
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 26 * j, y - 62, x + 32 * j, y + 42 - 18 * Math.abs(j))
        c.stroke()
      }
    }
    c.fillStyle = '#fff4ba'
    c.strokeStyle = '#482215'
    c.lineWidth = 9
    c.font = 'italic bold 76px Georgia,serif'
    c.textAlign = 'center'
    c.strokeText('Solo', 384, 210)
    c.fillText('Solo', 384, 210)
    c.strokeStyle = '#ffc342'
    c.lineWidth = 12
    c.strokeRect(5, 5, 758, 246)
  })
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.43 })
}

export function becak(g, wheels, parts, tools) {
  const { put, part, box, rod, pipe, egg, tire, ring, label } = tools
  const body = put(g, new T.Group(), 0, 0, 0)
  const cab = parts.cab = put(g, new T.Group(), 0, 0, -0.04)
  const art = landscape()
  const cloth = new T.MeshStandardMaterial({ color: 0xc8202a, side: T.DoubleSide, roughness: 0.72 })
  const enamel = new T.MeshStandardMaterial({
    color: green,
    metalness: 0.33,
    roughness: 0.25,
    side: T.DoubleSide,
  })
  const surface = (mat, point) =>
    part(cab, new ParametricGeometry((u, v, p) => p.set(...point(u, v)), 32, 12), mat, 0, 0, 0)
  parts.radius = 0.352
  for (const side of [-1, 0, 1]) {
    const parent = side ? cab : body,
      x = side * 0.651,
      z = side ? -0.56 : 1.19
    const wheel = tire(parent, x, parts.radius, z, parts.radius, 0.061)
    ring(wheel, cream, side * 0.031, 0, 0, 0.313, 0.009)
    batch(wheel)
    wheels.push(wheel)
    const arc = (r, t, offset = 0) => [x + offset, 0.352 + r * Math.cos(t), z + r * Math.sin(t)]
    for (const [r, w, color] of [
      [0.412, 0.043, side ? green : red],
      [0.453, 0.009, gold],
    ])
      pipe(parent, color, w, ...Array.from({ length: 15 }, (_, i) => arc(r, (i - 7) * 0.219)))
    for (const t of [-1.37, 1.37]) rod(parent, chrome, [x + 0.044, 0.352, z], arc(0.414, t), 0.009)
    if (side) {
      rod(cab, chrome, [side * 0.45, 0.352, z], [side * 0.727, 0.352, z], 0.038)
      // Painted fan guards on the outside of the passenger wheels.
      surface(art, (u, v) => arc(0.23 + 0.182 * v, (0.5 - u) * 2.82 * side, 0.056 * side))
      for (const r of [0.228, 0.412])
        pipe(
          cab,
          gold,
          0.01,
          ...Array.from({ length: 15 }, (_, i) => arc(r, (i - 7) * 0.202, side * 0.057)),
        )
    }
  }
  // Upholstered front bench with piping, fluted cushions and a curved foot box.
  box(cab, enamel, 0, 0.305, -0.652, 1.124, 0.127, 1.067, 0.051)
  box(cab, green, 0, 0.47, -0.437, 1.086, 0.32, 0.556, 0.069)
  box(cab, red, 0, 0.653, -0.461, 1.068, 0.143, 0.51, 0.065)
  box(cab, green, 0, 0.924, -0.166, 1.154, 0.73, 0.139, 0.062)
  for (let j = -5; j <= 5; j++) box(cab, red, j * 0.092, 0.955, -0.253, 0.098, 0.598, 0.109, 0.043)
  rod(cab, gold, [-0.525, 1.254, -0.254], [0.525, 1.254, -0.254], 0.017)
  rod(cab, cream, [-0.502, 0.644, -0.713], [0.502, 0.644, -0.713], 0.009)
  for (let i = -4; i <= 4; i++) box(cab, 0x965026, i * 0.112, 0.382, -0.928, 0.102, 0.021, 0.391)
  const nose = (u, v) => [
    0.566 - u * 1.132,
    0.274 + v * 0.331,
    -1.179 - v * 0.073 - 0.068 * Math.sin(Math.PI * u),
  ]
  surface(art, nose)
  for (const v of [0, 1]) pipe(cab, chrome, 0.024, nose(0, v), nose(0.5, v), nose(1, v))
  // Arched canvas with stitched panels, scalloped valance and folding struts.
  const hood = (u, v) => [
    (u - 0.5) * 1.39,
    1.456 +
      0.18 * Math.sin(Math.PI * u) +
      0.035 * Math.sin(Math.PI * v) -
      0.012 * Math.sin(6 * Math.PI * v) ** 2,
    -0.079 - 1.023 * v,
  ]
  surface(cloth, hood)
  for (const v of [0, 0.33, 0.66, 1])
    pipe(cab, v === 1 ? gold : 0x881d1d, 0.013, ...Array.from({ length: 11 }, (_, i) => hood(i / 10, v)))
  const hem = (u, v) => {
    const [x, y, z] = hood(u, 1)
    return [x, y - v * (0.052 + 0.048 * Math.abs(Math.sin(9 * Math.PI * u))), z]
  }
  surface(cloth, hem)
  pipe(cab, gold, 0.009, ...Array.from({ length: 55 }, (_, i) => hem(i / 54, 1)))
  for (const s of [-1, 1]) {
    const pivot = [s * 0.555, 0.828, -0.22]
    const edge = (s + 1) / 2
    const edgePoint = (t, v) => {
      const top = hood(edge, t)
      return top.map((n, k) => n + (pivot[k] - n) * v)
    }
    surface(cloth, (u, v) => edgePoint(u * 0.47, v))
    for (const t of [0, 0.235, 0.47]) rod(cab, gold, pivot, hood(edge, t), 0.016)
    pipe(cab, gold, 0.011, ...Array.from({ length: 13 }, (_, i) => hood(edge, i / 12)))
    for (const t of [0.064, 0.127])
      pipe(cab, cream, 0.008, ...Array.from({ length: 7 }, (_, i) => edgePoint((i * 0.47) / 6, t)))
    rod(cab, chrome, [s * 0.519, 0.354, -1.17], [s * 0.545, 0.57, -1.243], 0.021)
    rod(cab, chrome, [s * 0.254, 1.16, 0.075], [s * 0.415, 1.112, 0.065], 0.008)
    pipe(cab, iron, 0.006, [s * 0.258, 1.146, 0.08], [s * 0.223, 0.806, 0.003], [s * 0.49, 0.443, -0.38])
    box(cab, 0x9d1618, s * 0.477, 0.578, -0.132, 0.077, 0.103, 0.088, 0.026)
    rod(cab, chrome, pivot, hood(edge, 1), 0.014)
    pipe(
      cab,
      green,
      0.039,
      [s * 0.55, 0.37, -1.164],
      [s * 0.55, 0.831, -0.72],
      [s * 0.56, 0.865, -0.336],
      pivot,
    )
    box(cab, iron, s * 0.548, 0.87, -0.54, 0.08, 0.064, 0.402, 0.03)
    rod(cab, chrome, [s * .584, .853, -.717], [s * .584, .853, -.364], .009)
    egg(cab, gold, ...pivot, 0.04, 0.041, 0.04)
    rod(cab, green, [s * 0.54, 0.38, -0.15], [0, 0.419, 0], 0.041)
    rod(cab, chrome, [0, 1.154, 0.037], [s * 0.418, 1.173, 0.119], 0.019)
    rod(cab, iron, [s * 0.263, 1.17, 0.088], [s * 0.43, 1.173, 0.123], 0.029)
    egg(cab, cream, s * 0.545, 0.57, -1.243, 0.047, 0.047, 0.043)
    rod(body, green, [0, 0.339, 0.548], [s * 0.052, 0.352, 1.19], 0.024)
    rod(body, green, [0, 0.935, 0.795], [s * 0.052, 0.352, 1.19], 0.019)
  }
  egg(cab, gold, -.231, 1.207, .081, .037, .033, .037)
  rod(cab, iron, [-.231, 1.197, .08], [-.258, 1.204, .125], .006)
  for (const t of [.32, .64]) {
    pipe(cab, cream, .004, ...Array.from({ length: 17 }, (_, i) => hood(i / 16, t)))
  }
  label(cab, 'B E C A K   •   S O L O', 0, 0.938, -0.093, 0.935, 0.199, '#134331', '#ffe49c')
  rod(cab, green, [0, 0.344, 0], [0, 1.177, 0.036], 0.049)
  rod(body, green, [0, 0.359, -0.02], [0, 0.334, 0.548], 0.052)
  rod(body, green, [0, 0.334, 0.548], [0, 1.013, 0.824], 0.031)
  rod(body, green, [0, 0.829, 0], [0, 0.334, 0.548], 0.036)
  for (const s of [-1, 1]) {
    rod(body, chrome, [s * 0.084, 0.354, 1.19], [s * 0.111, 0.831, 1.32], 0.012)
    rod(body, green, [s * 0.098, 0.829, 0.805], [s * 0.098, 0.829, 1.447], 0.016)
  }
  for (let j = 0; j < 6; j++)
    rod(body, chrome, [-0.105, 0.831, 0.969 + j * 0.092], [0.105, 0.831, 0.969 + j * 0.092], 0.01)
  box(body, red, 0, 0.798, 1.436, 0.154, 0.066, 0.03, 0.012)
  ring(body, iron, 0.068, 0.334, 0.548, 0.117, 0.014)
  for (const s of [-1, 1])
    rod(body, iron, [0.069, 0.334 + s * 0.116, 0.548], [0.069, 0.352 + s * 0.045, 1.19], 0.007)
  box(body, 0x5f3322, 0, 1.006, 0.797, 0.265, 0.079, 0.31, 0.036)
  batch(body)
  batch(cab)

  const rider = (parts.rider = put(g, new T.Group(), 0, 0, 0))
  const torso = put(rider, new T.Group(), 0, 1.076, 0.79)
  const skin = 0xae704c,
    shirt = 0x275269
  egg(torso, shirt, 0, 0.244, 0, 0.218, 0.345, 0.159)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.046
    const line = []
    for (let j = 1; j <= 8; j++) {
      const y = j * 0.06
      line.push([x, y, 0.161 * Math.sqrt(Math.max(0, 1 - (x / 0.218) ** 2 - ((y - 0.244) / 0.345) ** 2))])
    }
    pipe(torso, 0xeac486, 0.006, ...line)
  }
  egg(torso, skin, 0, 0.533, 0, 0.076, 0.128, 0.075)
  egg(torso, skin, 0, 0.647, -0.019, 0.123, 0.156, 0.134)
  egg(torso, iron, 0, 0.68, 0.054, 0.128, 0.129, 0.093)
  egg(torso, 0x69432d, 0, 0.756, -0.024, 0.148, 0.086, 0.155)
  egg(torso, 0x69432d, 0, 0.74, -0.161, 0.141, 0.017, 0.135)
  for (const s of [-1, 1]) {
    egg(torso, iron, 0.049 * s, 0.665, -0.139, 0.012, 0.01, 0.009)
    egg(torso, skin, 0.122 * s, 0.637, -0.006, 0.024, 0.041, 0.023)
  }
  batch(torso)
  const arms = [-1, 1].map((s) => {
    const upper = link(rider, rod, shirt, 0.072),
      lower = link(rider, rod, skin, 0.05)
    const hand = egg(rider, skin, 0, 0, 0, 0.055, 0.057, 0.073)
    const shoulder = new T.Vector3(),
      elbow = new T.Vector3()
    return () => {
      hand.position.set(s * 0.342, 1.173, 0.104).applyMatrix4(cab.matrix)
      shoulder.set(s * 0.172, 0.425, 0).applyMatrix4(torso.matrix)
      elbow.copy(shoulder).lerp(hand.position, 0.52)
      elbow.y -= 0.106
      elbow.x += s * 0.057
      upper(shoulder, elbow)
      lower(elbow, hand.position)
    }
  })
  pedals(g, rider, parts, tools, 0.548, 1.092, 0.79)
  parts.pose = (dt, speed, turn, braking, cycle) => {
    cab.rotation.y = turn * 0.32
    cab.updateMatrix()
    torso.rotation.set(-0.34 - Math.min(0.13, Math.abs(speed) * 0.023), 0, cycle * 0.054 + turn * 0.1)
    torso.updateMatrix()
    for (const arm of arms) arm()
  }
  parts.pose(0, 0, 0, false, 0)
}
