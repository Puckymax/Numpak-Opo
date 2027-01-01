import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { PI, V, texture } from './world'
export const fleet = [
  ['Sport GT', 195, 8.4, 2.63, 1.02, 1.21, 7.1],
  ['Motor Matic', 95, 6.1, 1.35, 0.38, 1.59, 4.9],
  ['Motor Balap', 235, 11, 1.45, 0.44, 1.45, 5.4],
  ['Sepeda', 38, 2.6, 1.1, 0.35, 1.56, 4.6],
  ['Skateboard', 26, 2, 0.74, 0.3, 1.63, 4.2],
  ['Excavator', 16, 1.6, 2, 1.5, 2.6, 11.4],
  ['Damkar', 105, 4.1, 4.1, 1.31, 2.35, 11.3],
  ['Truk Tangki', 90, 3.4, 4.3, 1.26, 2.35, 11.5],
  ['Motor Mberr', 140, 7.6, 1.4, 0.4, 1.52, 5.1],
]
const rubber = 0x13151a,
  dark = 0x20252b,
  chrome = 0x9ba6ad,
  white = 0xf5f0e8,
  glass = 0x192934,
  amber = 0xffaa04
const shared = new Map()
function mat(c) {
  if (c.isMaterial) return c
  if (!shared.has(c))
    shared.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.46, metalness: 0.18 }))
  return shared.get(c)
}
const windowMat = new T.MeshStandardMaterial({ color: glass, metalness: 0.58, roughness: 0.19 })
const geometry = new Map()
const blob = new T.MeshBasicMaterial({
  map: texture(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 20, 64, 64, 64)
    g.addColorStop(0, '#000c')
    g.addColorStop(0.64, '#0007')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
})
function put(parent, o, x, y, z) {
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
function part(p, g, c, x, y, z) {
  let o = put(p, new T.Mesh(g, mat(c)), x, y, z)
  o.castShadow = true
  o.receiveShadow = true
  return o
}
function box(p, c, x, y, z, w, h, d, r = 0) {
  let key = [w, h, d, r].join()
  if (!geometry.has(key))
    geometry.set(key, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d))
  return part(p, geometry.get(key), c, x, y, z)
}
function rod(p, c, a, b, r, n = 12) {
  let u = new V(...a),
    v = new V(...b),
    m = u.clone().lerp(v, 0.5),
    dir = v.sub(u)
  const o = part(p, new T.CylinderGeometry(r, r, dir.length(), n), c, ...m.toArray())
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize())
  return o
}
function egg(p, c, x, y, z, w, h, d) {
  let o = part(p, new T.SphereGeometry(1, 24, 16), c, x, y, z)
  o.scale.set(w, h, d)
  return o
}
function label(p, text, x, y, z, w, h, bg = '#101318', fg = 'white') {
  const map = texture(512, 128, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 128)
    c.strokeStyle = fg
    c.lineWidth = 4
    c.strokeRect(5, 5, 502, 118)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.font = 'bold 90px Arial'
    c.fillText(text, 256, 97, 460)
  })
  return part(p, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z)
}
function tire(p, x, y, z, r, w, spoke = false) {
  const g = put(p, new T.Group(), x, y, z)
  const tor = (R, W, c) => {
    const t = part(g, new T.TorusGeometry(R, W, 10, 32), c, 0, 0, 0)
    t.rotation.y = PI / 2
    return t
  }
  tor(r - w * 0.44, w * 0.44, rubber)
  if (!spoke) rod(g, 0x242429, [-w / 2, 0, 0], [w / 2, 0, 0], r * 0.81, 28)
  rod(g, chrome, [-w * 0.53, 0, 0], [w * 0.53, 0, 0], r * 0.12, 16)
  for (const s of [-1, 1]) {
    let X = w * 0.48 * s
    tor(r * (spoke ? 0.86 : 0.66), r * 0.041, chrome).position.x = X
    for (let i = 0; i < (spoke ? 9 : 5); i++)
      box(
        g,
        spoke ? chrome : 0x59606a,
        X,
        0,
        0,
        w * 0.12,
        spoke ? 0.012 : 0.043,
        r * (spoke ? 1.7 : 1.34),
      ).rotation.x = (PI * i) / (spoke ? 9 : 5)
  }
  return g
}
function pipe(g, material, radius, ...points) {
  return part(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new V(...p))), 20, radius, 8, false),
    material,
    0,
    0,
    0,
  )
}
function ring(g, c, x, y, z, r, t, axis = 'x') {
  const o = part(g, new T.TorusGeometry(r, t, 6, 32), c, x, y, z)
  if (axis === 'x') o.rotation.y = PI / 2
  if (axis === 'y') o.rotation.x = PI / 2
  return o
}
// Cross sections for bodywork and fairings. Values give depth, height, half width and half thickness.
function shell(g, c, rows) {
  const pos = [],
    idx = [],
    segments = 18
  rows.forEach(([z, y, w, h], j) => {
    for (let i = 0; i < segments; i++) {
      const a = (i * PI * 2) / segments
      pos.push(Math.cos(a) * w, y + Math.sin(a) * h, z)
      if (j > 0) {
        const m = j * segments + i,
          n = j * segments + ((i + 1) % segments)
        idx.push(m - segments, n - segments, m, m, n - segments, n)
      }
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const o = part(g, geo, c, 0, 0, 0)
  o.material.side = T.DoubleSide
  return o
}
function industrial(g, id, { base, boom, stick }) {
  if (id === 5) {
    for (const s of [-1, 1]) {
      const x = s * 1.06
      for (let j = 0; j < 12; j++) {
        const a = (PI * j) / 11
        for (const d of [-1, 1]) {
          const tread = box(
            g,
            0x414143,
            x,
            0.49 + 0.443 * Math.cos(a),
            d * (1.67 + 0.438 * Math.sin(a)),
            0.71,
            0.074,
            0.135,
          )
          tread.rotation.x = a * d
        }
      }
      for (let i = -3; i <= 3; i++) {
        const z = i * 0.53
        rod(g, 0x292725, [x + s * 0.36, 0.49, z], [x + s * 0.384, 0.49, z], 0.133, 18)
        rod(g, 0xb18438, [x + s * 0.382, 0.49, z], [x + s * 0.4, 0.49, z], 0.058)
      }
      const dx = s * 0.23
      rod(boom, amber, [dx, 0, -0.65], [dx, 1.64, -1.48], 0.092)
      rod(boom, chrome, [dx, 1.64, -1.48], [dx, 2.89, -2.09], 0.059)
      pipe(
        boom,
        dark,
        0.03,
        [dx, 0.41, 0.11],
        [dx, 1.72, -0.64],
        [dx, 3.47, -1.88],
        [dx, 3.6, -3.33],
        [dx, 3.23, -3.89],
      )
      for (let z of [-1.43, -0.62, 0.14]) box(base, dark, -0.85 + s * 0.61, 1.62, z, 0.047, 1.69, 0.07)
      for (let z of [-1.37, 0.15]) box(base, dark, -0.85, 1.22, z, 1.23, 0.057, 0.145)
      rod(boom, dark, [-0.34, 3.26, -3.71], [0.34, 3.26, -3.71], 0.119)
      rod(stick, chrome, [dx, -0.14, -0.97], [dx, -2.89, -1.23], 0.048)
      rod(stick, dark, [dx, -0.14, -0.97], [dx, -0.15, -0.16], 0.078)
      rod(stick, amber, [dx, -0.14, -0.97], [dx, -1.76, -1.121], 0.084)
      rod(stick, dark, [dx, -2.89, -1.23], [dx, -3.06, -0.65], 0.07)
    }
    for (let i = 0; i < 6; i++) box(base, 0x393735, 1.464, 0.36 + i * 0.106, 0.83, 0.017, 0.05, 1.34)
    rod(base, dark, [0.9, 0.97, 1.21], [0.9, 1.69, 1.21], 0.077)
    ring(base, chrome, 0.9, 1.68, 1.21, 0.074, 0.011, 'y')
    for (let x of [-1.13, -0.53]) box(base, white, x, 2.51, -1.559, 0.154, 0.12, 0.059, 0.019)
    for (let x of [-1.22, 1.22]) box(base, 0xdb2415, x, 0.38, 1.851, 0.211, 0.127, 0.076, 0.028)
    box(base, 0x483a27, 0, 0.23, 1.872, 2.49, 0.057, 0.044)
    pipe(
      base,
      dark,
      0.032,
      [1.22, 1.04, -0.69],
      [1.22, 1.91, -0.62],
      [1.22, 1.91, 0.33],
      [1.22, 1.09, 0.43],
    )
    return
  }
  const fire = id === 6
  for (const s of [-1, 1]) {
    box(g, dark, s * 1.23, 2.49, -3.709, 0.072, 1.23, 0.13)
    box(g, dark, s * 1.247, 2.423, -2.176, 0.05, 1.02, 0.094)
    box(g, dark, s * 1.252, 1.85, -2.43, 0.034, 0.071, 0.271)
    rod(g, dark, [0.12 * s, 1.996, -3.929], [0.872 * s, 2.23, -3.929], 0.023)
    box(g, chrome, s * 1.173, 0.784, -3.33, 0.312, 0.14, 0.74)
    box(g, chrome, s * 1.196, 0.665, -0.184, 0.086, 0.12, 1.899)
    box(g, dark, s * 1.196, 0.485, -0.183, 0.086, 0.098, 1.899)
    for (let z of [-2.58, 1.67, 2.85]) {
      ring(g, chrome, 1.26 * s, 0.54, z, 0.284, 0.048)
      rod(g, 0x727573, [1.204 * s, 0.54, z], [1.29 * s, 0.54, z], 0.198)
      for (let k = 0; k < 8; k++)
        box(
          g,
          chrome,
          1.296 * s,
          0.54 + Math.sin((k * PI) / 4) * 0.153,
          z + Math.cos((k * PI) / 4) * 0.153,
          0.029,
          0.04,
          0.04,
        )
    }
    box(g, dark, s * 1.052, 0.447, 3.467, 0.41, 0.55, 0.066)
    box(g, chrome, s * 0.978, 0.42, 3.678, 0.437, 0.059, 0.078)
    box(g, amber, s * 1.079, 0.773, 3.76, 0.114, 0.177, 0.044)
    if (fire) {
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 9; k++)
          box(g, 0x697581, s * 1.239, 1.38 + k * 0.16, -0.49 + j * 1.61, 0.01, 0.016, 1.373)
        box(g, dark, s * 1.258, 1.48, -0.49 + j * 1.61, 0.036, 0.085, 0.39)
      }
      box(g, white, s * 1.221, 3, 1.16, 0.042, 0.11, 4.86)
      for (let i = 0; i < 2; i++)
        rod(g, chrome, [s * (0.67 + i * 0.37), 1.14, 3.805], [s * (0.67 + i * 0.37), 3.25, 3.805], 0.029)
      for (let j = 0; j < 7; j++)
        rod(g, chrome, [s * 0.67, 1.18 + j * 0.326, 3.805], [s * 1.04, 1.18 + j * 0.326, 3.805], 0.021)
      for (let x of [0.26, 0.473]) {
        rod(g, dark, [s * x, 1.742, 3.69], [s * x, 1.742, 3.896], 0.105)
        ring(g, chrome, s * x, 1.742, 3.896, 0.081, 0.014, 'z')
      }
    } else {
      pipe(
        g,
        chrome,
        0.032,
        [s * 0.96, 2.23, -1.23],
        [s * 0.96, 3.25, -1.26],
        [s * 0.96, 3.25, 3.45],
        [s * 0.96, 2.52, 3.6],
      )
      rod(g, chrome, [s * 0.955, 0.85, 3.715], [s * 0.955, 2.804, 3.715], 0.043)
      rod(g, chrome, [s * 0.99, 0.98, -1], [s * 0.99, 0.98, 3.55], 0.081)
    }
  }
  box(g, chrome, 0, 0.535, 3.71, 2.42, 0.078, 0.115)
  label(g, 'AD 4527 NO', 0, 0.82, -3.946, 0.54, 0.13).rotation.y = PI
  if (fire) {
    box(g, dark, 0, 1.621, 3.713, 1.233, 0.626, 0.042)
    for (let i = -2; i <= 2; i++) box(g, amber, i * 0.236, 1.476, 3.753, 0.129, 0.051, 0.038)
    for (let j = 0; j < 2; j++)
      rod(g, 0xd8e0e2, [0.657 + j * 0.28, 3.28, -1.17], [0.657 + j * 0.28, 3.28, 3.39], 0.117)
  } else {
    for (let j = 0; j < 6; j++)
      rod(g, chrome, [0.619, 1.05 + j * 0.311, 3.723], [0.956, 1.05 + j * 0.311, 3.723], 0.026)
    rod(g, chrome, [0.619, 1, 3.715], [0.619, 2.802, 3.715], 0.035)
    for (let z of [-0.4, 1.92]) rod(g, dark, [0, 3.11, z], [0, 3.314, z], 0.39, 24)
    pipe(g, 0x18769b, 0.079, [0, 1.05, 3.42], [0, 1.32, 3.89], [-0.67, 1.35, 3.887], [-0.91, 0.83, 3.85])
  }
}
function twoWheels(g, id, c, brake) {
  const race = id === 2,
    bike = id === 3
  if (id === 4) {
    for (const d of [-1, 1]) {
      box(g, 0x332a29, 0, 0.169, d * 0.459, 0.251, 0.036, 0.145, 0.017).rotation.x = -d * 0.28
      box(g, 0x25242a, 0, 0.166, 0, 0.241, 0.011, 0.826)
      rod(g, chrome, [-0.128, 0.076, d * 0.303], [0.128, 0.076, d * 0.303], 0.018)
      for (const s of [-1, 1])
        rod(g, 0xffce6a, [s * 0.09, 0.069, d * 0.303], [s * 0.137, 0.069, d * 0.303], 0.061, 20)
    }
    return
  }
  for (const s of [-1, 1]) {
    const end = bike ? 0.567 : 0.688,
      dx = s * (bike ? 0.045 : race ? 0.115 : 0.088)
    rod(g, chrome, [dx, 0.329, -end], [dx, 0.712, -0.51], bike ? 0.012 : 0.024)
    rod(g, bike ? c : 0xb98d36, [dx, 0.615, -0.534], [dx, 0.992, -0.441], bike ? 0.017 : 0.035)
    rod(g, dark, [dx, 0.328, end], [dx, 0.367, 0.006], bike ? 0.012 : 0.039)
    rod(g, rubber, [0.301 * s, 1.032, -0.442], [0.407 * s, 1.032, -0.442], 0.035)
    rod(g, chrome, [s * 0.268, 1.052, -0.486], [s * 0.394, 1.016, -0.508], 0.009)
    if (bike) {
      rod(g, c, [dx, 0.329, end], [0, 0.865, 0.131], 0.014)
      rod(g, dark, [0, 0.332, 0], [dx * 2.12, 0.332 + s * 0.158, 0], 0.016)
      box(g, chrome, dx * 2.12, 0.332 + s * 0.158, 0, 0.095, 0.017, 0.074)
    } else {
      for (const z of [-end, end]) {
        ring(g, chrome, dx, 0.326, z, 0.136, 0.013)
        ring(g, race ? 0xf84d37 : chrome, dx * 0.72, 0.326, z, 0.23, 0.008)
        box(g, 0xd44c23, dx, 0.422, z + 0.087, 0.042, 0.104, 0.042, 0.012)
      }
      pipe(g, rubber, 0.016, [dx, 0.315, end], [dx, 0.614, 0.384], [dx, 0.717, 0.204])
      for (let i = 0; i < 9; i++)
        ring(g, race ? amber : chrome, dx, 0.373 + i * 0.025, 0.614 - i * 0.023, 0.033, 0.008, 'y')
      rod(g, dark, [s * 0.151, 0.552, 0.827], [s * 0.235, 0.557, 0.834], 0.013)
      egg(g, 0xff7324, s * 0.236, 0.562, 0.837, 0.043, 0.026, 0.028)
      pipe(g, 0x424443, 0.013, [dx, 0.37, -0.646], [dx, 0.697, -0.571], [dx, 1.016, -0.456])
    }
  }
  if (bike) {
    ring(g, chrome, 0.065, 0.337, 0, 0.101, 0.01)
    for (const y of [0.248, 0.416])
      rod(g, 0x444444, [0.055, y, 0], [0.055, 0.327 + (y - 0.333) * 0.49, 0.575], 0.005)
    box(g, dark, 0, 0.958, 0.121, 0.135, 0.044, 0.261, 0.021)
    pipe(g, 0x353b42, 0.01, [0.32, 1.027, -0.433], [0.06, 0.709, -0.581], [-0.052, 0.493, -0.559])
    return
  }
  const finish = new T.MeshPhysicalMaterial({
    color: c,
    roughness: 0.24,
    metalness: 0.24,
    clearcoat: 0.75,
  })
  if (!race)
    shell(g, finish, [
      [-0.52, 0.572, 0.01, 0.061],
      [-0.246, 0.612, 0.17, 0.196],
      [0.039, 0.624, 0.207, 0.178],
      [0.375, 0.689, 0.246, 0.139],
      [0.622, 0.756, 0.201, 0.11],
      [0.812, 0.792, 0.108, 0.054],
      [0.848, 0.795, 0.004, 0.012],
    ])
  shell(g, finish, [
    [-0.989, 0.537, 0.012, 0.01],
    [-0.861, 0.652, 0.111, 0.028],
    [-0.684, 0.686, 0.116, 0.024],
    [-0.512, 0.645, 0.097, 0.019],
    [-0.497, 0.619, 0.02, 0.003],
  ])
  if (race) {
    shell(g, finish, [
      [-0.691, 0.794, 0.146, 0.161],
      [-0.469, 0.819, 0.272, 0.264],
      [-0.219, 0.911, 0.245, 0.199],
      [-0.079, 0.907, 0.173, 0.117],
      [0.034, 0.891, 0.052, 0.029],
    ])
    shell(g, finish, [
      [-0.19, 0.769, 0.085, 0.068],
      [0.094, 0.754, 0.214, 0.133],
      [0.473, 0.883, 0.193, 0.098],
      [0.784, 0.972, 0.097, 0.043],
      [0.841, 0.993, 0.009, 0.009],
    ])
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++)
        pipe(
          g,
          0x1a181a,
          0.013,
          [s * 0.243, 0.68 - n * 0.042, -0.413],
          [s * 0.25, 0.64 - n * 0.042, -0.348],
          [s * 0.239, 0.59 - n * 0.042, -0.254],
        )
      rod(g, chrome, [0.18 * s, 0.339, -0.29], [0.18 * s, 0.276, 0.275], 0.027)
    }
    box(g, brake, 0, 0.947, 0.796, 0.184, 0.038, 0.045, 0.014)
  } else {
    shell(g, finish, [
      [-0.781, 0.89, 0.055, 0.121],
      [-0.64, 0.842, 0.199, 0.173],
      [-0.507, 0.718, 0.202, 0.274],
      [-0.363, 0.48, 0.18, 0.167],
      [-0.173, 0.344, 0.153, 0.041],
    ])
    box(g, rubber, 0, 0.336, -0.084, 0.376, 0.05, 0.49, 0.02)
  }
  const tail = id === 8 ? 1.33 : 0.91
  rod(g, 0x16181a, [0.226, 0.442, tail], [0.226, 0.455, tail + 0.043], id === 8 ? 0.091 : 0.059)
  ring(g, chrome, 0.226, 0.455, tail + 0.043, id === 8 ? 0.086 : 0.056, 0.006, 'z')
}
export function vehicle(id, color, low = false, gt) {
  const g = new T.Group(),
    wheels = [],
    parts = {},
    brake = new T.MeshStandardMaterial({ color: 0xed1221, emissive: 0xfe0011, emissiveIntensity: 0.4 })
  const shadow = put(g, new T.Mesh(new T.PlaneGeometry(1, 1), blob), 0, 0.074, 0)
  shadow.rotation.x = -PI / 2
  shadow.scale.set(fleet[id][4] * 3.3, fleet[id][6] * 0.95, 1)
  const wheel = (...a) => {
    let o = tire(g, ...a)
    wheels.push(o)
    return o
  }
  const paint = new T.MeshStandardMaterial({
    color: color || 0xffb300,
    metalness: 0.26,
    roughness: 0.26,
  })
  if (low) {
    // Small silhouettes for distant traffic to keep the scene inexpensive.
    if (id === 0) {
      box(g, paint, 0, 0.59, 0, 1.87, 0.78, 4.26, 0.21)
      box(g, windowMat, 0, 1.16, 0.06, 1.68, 0.56, 2.45, 0.18)
      box(g, paint, 0, 1.432, 0.06, 1.462, 0.05, 2.164)
      box(g, rubber, 0, 0.577, -2.128, 0.821, 0.234, 0.033)
      box(g, white, 0, 0.322, -2.148, 0.368, 0.135, 0.027)
      for (let s of [-1, 1]) {
        rod(g, paint, [s * 0.75, 0.912, -1.279], [s * 0.702, 1.456, -0.953], 0.051, 5)
        rod(g, paint, [s * 0.75, 0.891, 1.275], [s * 0.702, 1.408, 1.095], 0.083, 5)
        box(g, paint, s * 0.985, 1.053, -0.914, 0.212, 0.106, 0.158)
      }
      box(g, rubber, 0, 0.23, 0, 1.84, 0.19, 4.27)
      box(g, white, 0, 0.543, 2.14, 0.48, 0.132, 0.028)
      for (const s of [-1, 1]) {
        box(g, brake, s * 0.66, 0.774, 2.14, 0.445, 0.176, 0.04)
        box(g, white, s * 0.66, 0.65, -2.14, 0.445, 0.176, 0.04)
        for (const d of [-1, 1])
          rod(g, rubber, [s * 0.782, 0.355, d * 1.34], [s * 0.965, 0.355, d * 1.34], 0.355, 12)
      }
    } else {
      for (const d of [-1, 1]) rod(g, rubber, [-0.07, 0.3, d * 0.613], [0.07, 0.3, d * 0.613], 0.3, 12)
      box(g, paint, 0, 0.623, 0, 0.394, 0.356, 1.44)
      box(g, brake, 0, 0.72, 0.728, 0.22, 0.11, 0.036)
      box(g, 0x1a5748, 0, 1.155, 0, 0.477, 0.676, 0.344)
      rod(g, white, [0, 1.487, 0], [0, 1.784, 0], 0.173, 10)
      for (const s of [-1, 1]) rod(g, dark, [s * 0.188, 0.926, 0], [s * 0.213, 0.35, -0.128], 0.094, 6)
    }
    return { g }
  }
  if (id === 0) {
    // Source axes are Z-up with the nose towards +Z after glTF conversion.
    const car = put(g, gt, 0, 0, 0)
    car.rotation.y = PI
    parts.steer = []
    const axles = []
    car.traverse((o) => {
      if (/^Wheel(Front|Rear)[LR]$/.test(o.name)) axles.push(o)
      if (!o.isMesh) return
      o.castShadow = true
      o.receiveShadow = true
      const m = o.material
      if (m.name === 'Glass') {
        m.color.setHex(0x253640)
        m.metalness = 0.65
        m.roughness = 0.11
        m.transparent = true
        m.opacity = 0.42
        m.depthWrite = false
        m.side = T.FrontSide
        o.castShadow = false
      }
      if (m.name === 'Paint 1 Carmine') {
        m.color.setHex(0xffb306)
        m.metalness = 0.48
        m.roughness = 0.195
        m.clearcoat = 1
        m.clearcoatRoughness = 0.085
        m.envMapIntensity = 1.55
      }
      if (m.name === 'Paint 2 Carmine') {
        m.color.setHex(0x212833)
        m.roughness = 0.21
      }
      if (m.name === 'Brakelight') o.material = brake
    })
    car.updateMatrixWorld(true)
    for (const axle of axles) {
      const front = axle.name.startsWith('WheelFront')
      const center = axle.getWorldPosition(new V())
      if (front) axle.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(0, 0, 1), PI / 6))
      const pivot = put(g, new T.Group(), center.x, center.y, center.z)
      const hub = put(pivot, new T.Group(), 0, 0, 0)
      hub.attach(axle)
      for (const child of [...axle.children]) if (child.name.endsWith('BrakePad')) pivot.attach(child)
      if (front) parts.steer.push(pivot)
      wheels.push(hub)
    }
    const carbon = new T.MeshStandardMaterial({ color: 0x161a20, metalness: 0.38, roughness: 0.31 })
    for (const s of [-1, 1]) {
      // Curved upper lip, diffuser, vents and lamps follow the body contours.
      const tail = new T.CatmullRomCurve3([
        new V(0, 0.927, 1.84),
        new V(0.44 * s, 0.936, 1.837),
        new V(0.76 * s, 0.916, 1.81),
        new V(0.955 * s, 0.85, 1.8),
      ])
      part(g, new T.TubeGeometry(tail, 22, 0.021, 8, false), carbon, 0, 0, 0)
      box(g, carbon, 0.81 * s, 0.558, 1.88, 0.224, 0.182, 0.072, 0.035).rotation.y = s * 0.249
      for (let i = 0; i < 4; i++)
        box(g, 0x414449, 0.811 * s, 0.494 + i * 0.041, 1.918, 0.166, 0.012, 0.011).rotation.y = s * 0.249
      box(g, brake, 0.807 * s, 0.408, 1.914, 0.176, 0.019, 0.023, 0.007).rotation.y = s * 0.24
      box(g, carbon, 0.747 * s, 0.232, 1.861, 0.379, 0.156, 0.144, 0.047).rotation.y = s * 0.15
      for (const d of [0.67, 0.82]) {
        rod(g, chrome, [s * d, 0.238, 1.84], [s * d, 0.238, 1.992], 0.065, 24)
        rod(g, rubber, [s * d, 0.238, 1.992], [s * d, 0.238, 1.998], 0.053, 24)
      }
      rod(g, carbon, [0.57 * s, 0.897, 1.645], [0.63 * s, 1.076, 1.746], 0.023)
      box(g, carbon, 0.856 * s, 1.084, 1.735, 0.026, 0.103, 0.217, 0.012)
    }
    for (let j = -3; j <= 3; j++) box(g, carbon, j * 0.137, 0.166, 1.815, 0.024, 0.146, 0.286)
    box(g, carbon, 0, 1.072, 1.735, 1.724, 0.034, 0.196, 0.016).rotation.x = -0.098
    label(g, 'AD 2027 SO', 0, 0.318, 1.935, 0.39, 0.112)
    label(g, 'S  O  L  O', 0, 0.69, 1.935, 0.313, 0.055, '#111722', '#ebeeee')
    const steeringRoot = car.getObjectByName('InteriorSteeringCylinder')
    if (steeringRoot) {
      parts.steering = steeringRoot
      parts.neutral = steeringRoot.quaternion.clone()
    }
    // Position the digital readout just above the instrument panel.
    const display = (parts.display = texture(256, 128, () => {}))
    const readout = part(
      g,
      new T.PlaneGeometry(0.103, 0.064),
      new T.MeshBasicMaterial({ map: display }),
      0.026,
      0.762,
      -1.183,
    )
    readout.rotation.x = -0.195
  } else if (id === 5) {
    for (const x of [-1.06, 1.06]) {
      box(g, dark, x, 0.49, 0, 0.67, 0.95, 4.26, 0.31)
      for (let i = -8; i <= 8; i++) box(g, 0x565455, x, 0.957, i * 0.22, 0.69, 0.063, 0.13)
      for (let i = -3; i <= 3; i++)
        rod(g, 0x696265, [x - 0.36, 0.49, i * 0.53], [x + 0.36, 0.49, i * 0.53], 0.22)
    }
    let base = (parts.base = put(g, new T.Group(), 0, 1, 0))
    box(base, amber, 0, 0.52, 0.5, 2.93, 1.2, 2.77, 0.27)
    box(base, dark, 0, 0.12, 0.23, 2.94, 0.23, 3.26)
    box(base, dark, -0.85, 1.48, -0.61, 1.18, 2.12, 1.64, 0.12)
    box(base, windowMat, -0.85, 1.61, -0.64, 1.21, 1.59, 1.68, 0.15)
    box(base, amber, -0.85, 2.5, -0.59, 1.32, 0.16, 1.83, 0.06)
    for (let i = 0; i < 4; i++) box(base, rubber, 0.73, 0.38 + i * 0.132, 1.892, 0.97, 0.07, 0.04)
    label(base, 'SOLO  210', -0.59, 0.55, 1.898, 1.19, 0.35)
    let boom = (parts.boom = put(base, new T.Group(), 0.35, 0.73, -0.8))
    box(boom, amber, 0, 1.58, -1, 0.62, 0.58, 4, 0.1).rotation.x = 0.996
    box(boom, amber, 0, 3.26, -2.83, 0.57, 0.61, 2.25, 0.09)
    rod(boom, chrome, [0, -0.05, -0.65], [0, 2.83, -2.08], 0.107)
    let stick = (parts.stick = put(boom, new T.Group(), 0, 3.25, -3.71))
    box(stick, amber, 0, -1.48, -0.36, 0.47, 3.52, 0.46, 0.08).rotation.x = 0.235
    rod(stick, 0x746b53, [0, 0, -0.19], [0, -2.73, -0.9], 0.08)
    box(stick, dark, 0, -3.29, -0.54, 1.31, 1.21, 1.06, 0.18)
    for (let i = -2; i <= 2; i++) box(stick, chrome, i * 0.26, -3.8, 0.084, 0.14, 0.17, 0.48)
  } else if (id === 6 || id === 7) {
    let c = id === 6 ? 0xcb171b : 0x1f86ae
    box(g, dark, 0, 0.802, 0, 2.29, 0.44, 7.39)
    for (let i of [-1, 1]) for (let z of [-2.58, 1.67, 2.85]) wheel(i * 1.064, 0.54, z, 0.54, 0.38)
    box(g, c, 0, 1.97, -2.68, 2.48, 2.37, 2.39, 0.16)
    box(g, windowMat, 0, 2.445, -2.68, 2.51, 1, 2.41, 0.12)
    box(g, white, 0, 1.63, -2.68, 2.52, 0.16, 2.42)
    box(g, rubber, 0, 1.24, -3.889, 1.4, 0.57, 0.044)
    for (let j = 0; j < 4; j++) box(g, chrome, 0, 1.06 + j * 0.13, -3.919, 1.27, 0.03, 0.023)
    for (let s of [-1, 1]) {
      box(g, white, 0.949 * s, 1.119, -3.89, 0.389, 0.2, 0.052, 0.04)
      box(g, dark, 1.32 * s, 2.42, -3.32, 0.151, 0.46, 0.19, 0.052)
      rod(g, rubber, [s * 1.18, 2.634, -3.363], [s * 1.371, 2.634, -3.363], 0.041)
    }
    if (id === 6) {
      box(g, c, 0, 1.992, 1.17, 2.43, 2.26, 5.05, 0.1)
      for (let s of [-1, 1]) {
        box(g, 0x2861cc, s * 0.72, 3.216, -2.56, 0.6, 0.22, 0.36)
        for (let i = 0; i < 3; i++) box(g, chrome, s * 1.216, 2.06, -0.49 + i * 1.61, 0.03, 1.59, 1.38)
        box(g, white, s * 0.36, 3.33, 0.14, 0.08, 0.09, 6.46)
      }
      for (let i = 0; i < 19; i++) box(g, chrome, 0, 3.33, -2.85 + i * 0.342, 0.71, 0.07, 0.08)
      label(g, 'DAMKAR', 0, 2.3, 3.71, 1.94, 0.51, '#aa1712')
    } else {
      rod(g, 0xb7ced1, [0, 2, -1.26], [0, 2, 3.66], 1.21, 32)
      for (let z of [-1, 1, 3.43]) rod(g, c, [0, 2, z], [0, 2, z + 0.16], 1.24, 32)
      label(g, 'AIR BERSIH', 0, 2.12, 3.675, 1.9, 0.53, '#2682ad')
    }
    for (let s of [-1, 1]) {
      const plate = label(
        g,
        id === 6 ? 'DAMKAR' : 'AIR BERSIH',
        1.252 * s,
        1.829,
        -2.9,
        0.86,
        0.225,
        id === 6 ? '#b71616' : '#145e90',
      )
      plate.rotation.y = (s * PI) / 2
      if (id === 6) {
        const seal = label(g, 'PEMADAM KEBAKARAN', s * 1.253, 2.921, 1.123, 2.796, 0.286, '#b51417')
        seal.rotation.y = (s * PI) / 2
      }
    }
    for (let s of [-1, 1]) box(g, brake, s * 0.884, 0.768, 3.721, 0.44, 0.22, 0.05)
    label(g, 'AD 4527 NO', 0, 0.785, 3.72, 0.59, 0.16)
  } else {
    const bike = id === 3,
      skate = id === 4,
      racing = id === 2
    let c = color || [0, 0x39aea5, 0xe2201d, 0xeda51e, 0xfe7d22, 0, 0, 0, 0x795dc5][id]
    if (skate) {
      box(g, c, 0, 0.13, 0, 0.25, 0.061, 0.89, 0.04)
      for (let s of [-1, 1]) rod(g, chrome, [0, 0.068, 0.3 * s], [0, 0.13, 0.3 * s], 0.037)
    } else {
      for (let s of [-1, 1]) {
        wheel(0, 0.326, s * (bike ? 0.568 : 0.688), 0.324, bike ? 0.045 : racing ? 0.195 : 0.135, bike)
        rod(g, chrome, [0, 0.33, s * 0.637], [0, 0.718, s * 0.3], 0.034)
      }
      rod(g, dark, [0, 0.33, -0.66], [0, 1.046, -0.434], 0.038)
      rod(g, dark, [-0.4, 1.035, -0.44], [0.4, 1.035, -0.44], 0.027)
      if (bike) {
        rod(g, c, [0, 0.34, 0], [0, 0.93, -0.436], 0.032)
        rod(g, c, [0, 0.33, 0], [0, 0.96, 0.136], 0.031)
        rod(g, c, [0, 0.74, 0.1], [0, 0.855, -0.46], 0.024)
      } else {
        if (!racing) box(g, c, 0, 0.62, 0.087, 0.413, 0.34, 1.38, 0.153)
        if (racing) {
          egg(g, rubber, 0, 0.865, 0.167, 0.186, 0.047, 0.254)
          rod(g, dark, [0, 0.919, 0.71], [0, 0.558, 0.92], 0.041)
          box(g, 0x343238, 0, 0.523, -0.052, 0.385, 0.387, 0.471, 0.094)
          for (const side of [-1, 1]) {
            rod(g, chrome, [side * 0.194, 0.463, 0.019], [side * 0.22, 0.463, 0.019], 0.117, 24)
            rod(g, 0x3f3c3a, [side * 0.219, 0.463, 0.019], [side * 0.226, 0.463, 0.019], 0.098, 24)
            pipe(
              g,
              rubber,
              0.044,
              [side * 0.128, 0.764, 0.556],
              [side * 0.104, 0.633, 0.17],
              [side * 0.155, 0.726, -0.39],
            )
            pipe(
              g,
              chrome,
              0.026,
              [side * 0.1, 0.547, -0.287],
              [side * 0.103, 0.243, -0.236],
              [side * 0.135, 0.201, 0.191],
              [side * 0.182, 0.317, 0.346],
            )
          }
        } else box(g, rubber, 0, 0.8, 0.22, 0.436, 0.144, 0.87, 0.066)
        if (racing) {
          shell(g, c, [
            [-0.639, 0.813, 0.065, 0.048],
            [-0.485, 0.714, 0.22, 0.155],
            [-0.37, 0.59, 0.252, 0.33],
            [-0.29, 0.554, 0.244, 0.336],
            [-0.153, 0.466, 0.218, 0.256],
            [-0.06, 0.34, 0.128, 0.134],
            [0.052, 0.252, 0.041, 0.023],
          ])
          shell(
            g,
            new T.MeshPhysicalMaterial({ color: c, metalness: 0.32, roughness: 0.19, clearcoat: 1 }),
            [
              [-1.017, 0.856, 0.014, 0.017],
              [-0.95, 0.882, 0.166, 0.075],
              [-0.852, 0.904, 0.244, 0.122],
              [-0.661, 0.95, 0.27, 0.165],
              [-0.389, 0.871, 0.243, 0.123],
              [-0.31, 0.835, 0.091, 0.036],
            ],
          )
          for (let s of [-1, 1]) {
            pipe(
              g,
              white,
              0.018,
              [s * 0.047, 0.893, -0.989],
              [s * 0.146, 0.918, -0.945],
              [s * 0.233, 0.979, -0.837],
            )
            rod(g, dark, [0.115 * s, 0.932, -0.927], [0.122 * s, 0.949, -0.931], 0.038)
          }
          box(g, windowMat, 0, 1.095, -0.681, 0.362, 0.057, 0.406, 0.025).rotation.x = 0.63
        } else {
          egg(g, c, 0, 0.829, -0.486, 0.259, 0.309, 0.232)
          egg(g, white, 0, 0.961, -0.661, 0.13, 0.089, 0.052)
        }
        if (!racing) box(g, brake, 0, 0.736, 0.774, 0.302, 0.097, 0.047, 0.02)
        box(g, rubber, 0, 0.49, 0.92, 0.28, 0.385, 0.035)
        label(g, 'AD 2027', 0, 0.56, 0.946, 0.277, 0.1)
        rod(
          g,
          chrome,
          [0.226, 0.26, 0.25],
          [0.226, 0.438, id === 8 ? 1.33 : 0.91],
          id === 8 ? 0.114 : 0.073,
        )
        for (let s of [-1, 1]) {
          rod(g, dark, [0.29 * s, 1.046, -0.43], [0.414 * s, 1.21, -0.49], 0.012)
          egg(g, chrome, 0.43 * s, 1.21, -0.49, 0.079, 0.054, 0.024)
        }
      }
    }
    twoWheels(g, id, c, brake)
    const riderStart = g.children.length
    let y = skate ? 0.996 : bike ? 0.995 : 0.94
    let shirt = id === 1 ? 0x12614d : id === 2 ? 0xaf201b : 0x252532
    egg(g, shirt, 0, y + 0.234, 0.036, 0.253, 0.367, 0.181).rotation.x = racing ? -0.7 : -0.2
    for (let s of [-1, 1]) {
      let k = skate ? [s * 0.137, 0.55, s * 0.14] : [s * 0.21, 0.593, -0.157]
      rod(g, 0x293441, [s * 0.13, y, 0.082], k, 0.106)
      rod(g, 0x263342, k, [s * (skate ? 0.05 : 0.18), skate ? 0.219 : 0.341, s * 0.187], 0.083)
      box(g, white, s * (skate ? 0.05 : 0.18), skate ? 0.2 : 0.302, s * 0.187, 0.15, 0.109, 0.264, 0.04)
      let elbow = skate ? [s * 0.34, y + 0.25, 0.011] : [s * 0.31, y + 0.2, -0.073]
      rod(g, shirt, [s * 0.154, y + 0.384, 0], elbow, 0.088)
      rod(g, shirt, elbow, skate ? [s * 0.525, 1.164, 0.082] : [s * 0.351, 1.054, -0.45], 0.066)
    }
    const helmetZ = racing ? -0.243 : -0.109
    ring(g, rubber, 0, y + 0.584, helmetZ, 0.159, 0.009, 'y')
    for (const side of [-1, 1]) {
      rod(g, chrome, [side * 0.168, y + 0.663, helmetZ], [side * 0.177, y + 0.663, helmetZ], 0.028)
      egg(
        g,
        rubber,
        side * (skate ? 0.525 : 0.351),
        skate ? 1.164 : 1.054,
        skate ? 0.082 : -0.45,
        0.057,
        0.056,
        0.079,
      )
      egg(g, shirt, 0.157 * side, y + 0.38, racing ? -0.065 : 0, 0.104, 0.106, 0.097)
    }
    box(g, 0x19232a, 0, y + 0.117, 0.044, 0.441, 0.054, 0.326, 0.025)
    if (racing)
      for (let x of [-1, 1])
        pipe(
          g,
          white,
          0.016,
          [x * 0.08, y + 0.443, -0.029],
          [x * 0.139, y + 0.392, 0.074],
          [x * 0.192, y + 0.27, 0.126],
        )
    egg(g, dark, 0, y + 0.49, racing ? -0.17 : -0.079, 0.11, 0.136, 0.12)
    egg(g, id === 1 ? amber : white, 0, y + 0.668, racing ? -0.243 : -0.109, 0.173, 0.201, 0.184)
    egg(g, glass, 0, y + 0.673, racing ? -0.318 : -0.188, 0.176, 0.128, 0.16)
    const rider = (parts.rider = new T.Group())
    for (const mesh of g.children.slice(riderStart)) rider.add(mesh)
    g.add(rider)
  }
  if ([5, 6, 7].includes(id)) industrial(g, id, parts)
  return { g, wheels, parts, brake }
}
