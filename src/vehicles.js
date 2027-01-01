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
export function vehicle(id, color, low = false) {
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
      box(g, paint, 0, 0.59, 0, 1.87, 0.78, 4.26)
      box(g, windowMat, 0, 1.16, 0.06, 1.68, 0.56, 2.45)
      box(g, paint, 0, 1.46, 0.06, 1.68, 0.06, 2.45)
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
    // Body cross sections run from the nose to the tail.
    function hull(rows, m) {
      const sides = rows.map(([z, w, y, h]) => [
        [-w * 0.9, y, z],
        [w * 0.9, y, z],
        [w, y + 0.12, z],
        [w, h - 0.09, z],
        [w - 0.1, h, z],
        [-w + 0.1, h, z],
        [-w, h - 0.09, z],
        [-w, y + 0.12, z],
      ])
      let vertices = []
      for (let k = 1; k < sides.length; k++)
        for (let j = 0; j < 8; j++) {
          let a = sides[k - 1],
            b = sides[k],
            i = (j + 1) % 8
          vertices.push(...a[j], ...a[i], ...b[i], ...a[j], ...b[i], ...b[j])
        }
      for (const s of [sides[0], sides.at(-1)])
        for (let j = 1; j < 7; j++) vertices.push(...s[0], ...s[j], ...s[j + 1])
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      geo.computeVertexNormals()
      m.side = T.DoubleSide
      part(g, geo, m, 0, 0, 0)
    }
    hull(
      [
        [-2.29, 0.92, 0.21, 0.68],
        [-1.93, 0.99, 0.16, 0.8],
        [-1.27, 1.01, 0.15, 0.88],
        [-0.41, 0.965, 0.16, 0.9],
        [0.72, 0.98, 0.16, 0.9],
        [1.36, 1.04, 0.17, 0.95],
        [2.08, 1.01, 0.19, 0.94],
        [2.23, 0.945, 0.23, 0.91],
      ],
      paint,
    )
    box(g, rubber, 0, 0.19, 0, 1.95, 0.2, 4.51, 0.08)
    box(g, paint, 0, 1.385, 0.1, 1.46, 0.102, 1.11, 0.105)
    box(g, windowMat, 0, 1.123, 0.06, 1.58, 0.49, 1.45, 0.17)
    for (const s of [-1, 1]) {
      let end = s === 1 ? 1.57 : -1.12,
        roof = s === 1 ? 0.56 : -0.38
      const pane = box(
        g,
        windowMat,
        0,
        1.139,
        (end + roof) / 2,
        1.52,
        0.064,
        Math.hypot(end - roof, 0.48),
        0.028,
      )
      pane.rotation.x = Math.atan(0.48 / (end - roof))
      for (let j of [-1, 1]) {
        rod(g, paint, [0.82 * j, 0.875, end], [0.67 * j, 1.38, roof], s === 1 ? 0.123 : 0.065)
      }
      box(g, paint, 0.82 * s, 1.025, -0.05, 0.06, 0.36, 1.45, 0.03).rotation.z = s * 0.24
      box(g, windowMat, 0.816 * s, 1.116, 0.016, 0.05, 0.394, 1.397, 0.055).rotation.z = s * 0.26
      box(g, dark, 0.856 * s, 1.14, 0.215, 0.045, 0.45, 0.075)
      box(g, paint, 0.978 * s, 0.936, -0.552, 0.36, 0.139, 0.205, 0.065)
      box(g, rubber, 1.032 * s, 0.94, -0.44, 0.17, 0.085, 0.015, 0.015)
      box(g, rubber, 0.966 * s, 0.19, 0, 0.127, 0.092, 2.6, 0.03)
      box(g, white, 0.659 * s, 0.55, -2.29, 0.444, 0.106, 0.04, 0.02)
      box(g, rubber, 0.5 * s, 0.328, -2.296, 0.53, 0.15, 0.025)
      for (const z of [-1.39, 1.39]) {
        wheel(0.922 * s, 0.381, z, 0.38, 0.285)
      }
    }
    box(g, rubber, 0, 0.688, 2.212, 1.89, 0.325, 0.09, 0.049)
    box(g, 0x383536, 0, 0.696, 2.265, 1.49, 0.19, 0.02, 0.018)
    for (const s of [-1, 1]) {
      for (let x of [0.485, 0.745]) {
        const d = x * s
        rod(g, rubber, [d, 0.697, 2.26], [d, 0.697, 2.29], 0.129, 32)
        const light = part(g, new T.TorusGeometry(0.09, 0.025, 10, 32), brake, d, 0.697, 2.292)
        rod(g, 0x900013, [d, 0.697, 2.28], [d, 0.697, 2.296], 0.061, 24)
      }
      box(g, paint, s * 0.649, 1.016, 1.865, 0.108, 0.27, 0.21, 0.03).rotation.x = 0.36
      box(g, paint, s * 0.94, 1.161, 1.954, 0.063, 0.152, 0.34, 0.03)
      box(g, 0x282929, s * 0.675, 0.249, 2.197, 0.454, 0.16, 0.15, 0.04)
      for (let x of [0.59, 0.76]) {
        rod(g, chrome, [s * x, 0.219, 2.18], [s * x, 0.219, 2.325], 0.075, 20)
        rod(g, 0x111113, [s * x, 0.219, 2.324], [s * x, 0.219, 2.33], 0.06, 20)
      }
      box(g, brake, 0.765 * s, 0.427, 2.239, 0.199, 0.045, 0.019)
    }
    box(g, paint, 0, 1.163, 1.954, 1.91, 0.078, 0.26, 0.034)
    box(g, rubber, 0, 0.353, 2.224, 0.69, 0.265, 0.042, 0.03)
    label(g, 'AD 2027 SO', 0, 0.367, 2.25, 0.529, 0.15)
    label(g, 'N  •  G T', 0, 0.694, 2.282, 0.32, 0.077, '#1d2024')
    for (let x = -2; x <= 2; x++) box(g, rubber, x * 0.169, 0.165, 2.202, 0.032, 0.162, 0.21)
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
    rod(stick, 0x746b53, [0, 0, -0.47], [0, -2.73, -1.12], 0.08)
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
    for (let s of [-1, 1]) box(g, brake, s * 0.884, 0.768, 3.721, 0.44, 0.22, 0.05)
    label(g, 'AD 4527 NO', 0, 0.785, 3.72, 0.59, 0.16)
  } else {
    const bike = id === 3,
      skate = id === 4,
      racing = id === 2
    let c = color || [0, 0x39aea5, 0xe2201d, 0xeda51e, 0xfe7d22, 0, 0, 0, 0x795dc5][id]
    if (skate) {
      box(g, c, 0, 0.13, 0, 0.25, 0.061, 0.89, 0.04)
      for (let s of [-1, 1]) rod(g, white, [-0.12, 0.068, 0.3 * s], [0.12, 0.068, 0.3 * s], 0.062)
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
        box(g, c, 0, 0.62, 0.087, 0.413, 0.34, 1.38, 0.153)
        box(g, rubber, 0, 0.8, 0.22, 0.436, 0.144, 0.87, 0.066)
        if (racing) {
          box(g, c, 0, 0.67, -0.324, 0.525, 0.71, 0.685, 0.149).rotation.x = -0.32
          box(g, c, 0, 0.901, -0.699, 0.511, 0.341, 0.558, 0.11).rotation.x = 0.34
          box(g, windowMat, 0, 1.118, -0.693, 0.383, 0.057, 0.406, 0.025).rotation.x = 0.52
          box(g, c, 0, 0.927, 0.627, 0.325, 0.146, 0.453, 0.068).rotation.x = -0.32
          for (let s of [-1, 1]) {
            box(g, white, s * 0.131, 0.899, -0.957, 0.175, 0.061, 0.04).rotation.z = s * 0.24
            box(g, white, s * 0.265, 0.714, -0.36, 0.012, 0.071, 0.46).rotation.x = 0.32
          }
        } else {
          egg(g, c, 0, 0.829, -0.486, 0.259, 0.309, 0.232)
          egg(g, white, 0, 0.961, -0.661, 0.13, 0.089, 0.052)
        }
        box(g, brake, 0, 0.736, 0.774, 0.302, 0.097, 0.047, 0.02)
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
    egg(g, dark, 0, y + 0.49, racing ? -0.17 : -0.079, 0.11, 0.136, 0.12)
    egg(g, id === 1 ? amber : white, 0, y + 0.668, racing ? -0.243 : -0.109, 0.173, 0.201, 0.184)
    egg(g, glass, 0, y + 0.673, racing ? -0.318 : -0.188, 0.176, 0.128, 0.16)
  }
  return { g, wheels, parts, brake }
}
