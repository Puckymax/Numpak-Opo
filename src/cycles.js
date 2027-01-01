import * as T from 'three'
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js'
import { batch } from './motor'
import { texture } from './world'

const { PI, sin, cos } = Math
const steel = 0x9aa6b0,
  dark = 0x212631,
  black = 0x111419,
  sides = [-1, 1]

export function board(g, parts, wheels, { part, box, rod, put, ring }) {
  const grip = texture(256, 1024, (ctx) => {
    let seed = 91
    for (let y = 0; y < 1024; y += 2)
      for (let x = 0; x < 256; x += 2) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const v = 20 + (seed >>> 27)
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 3) + ')'
        ctx.fillRect(x, y, 2, 2)
      }
    ctx.fillStyle = '#f8b52a'
    for (const y of [201, 214, 793]) ctx.fillRect(0, y, 256, y === 201 ? 6 : 3)
    ctx.save()
    ctx.translate(126, 512)
    ctx.rotate(-PI / 2)
    ctx.font = 'italic 900 68px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('NUMPAK', 0, 1, 404)
    ctx.fillStyle = 'white'
    ctx.font = 'bold 24px Arial'
    ctx.fillText('S O L O    /    0 2 7', 0, 36)
    ctx.restore()
  })
  grip.anisotropy = 4
  // A continuous concave deck, with laminated edges following both kicks.
  const deck = (x, z, h) => [
    x * 0.12,
    0.129 + h + 0.008 * x * x + 0.058 * Math.max(0, (Math.abs(z) - 0.63) / 0.37) ** 1.33,
    z * 0.511,
  ]
  const edge = (u) => Math.sqrt(Math.max(0, 1 - Math.max(0, (Math.abs(u) - 0.76) / 0.24) ** 2))
  const sheet = (mat, fn) =>
    part(g, new ParametricGeometry((u, v, p) => p.set(...fn(u, v)), 8, 56), mat, 0, 0, 0)
  for (const [h, m] of [
    [0.018, new T.MeshStandardMaterial({ map: grip, roughness: 0.94, side: T.DoubleSide })],
    [0, new T.MeshStandardMaterial({ color: 0xc86221, side: T.DoubleSide })],
  ]) {
    sheet(m, (u, v) => deck((2 * u - 1) * edge(2 * v - 1), 1 - 2 * v, h))
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const m = new T.MeshStandardMaterial({ color: i === 1 ? 0x8d3620 : 0xf6c577, side: T.DoubleSide })
      sheet(m, (u, v) => deck(s * edge(v * 2 - 1), 2 * v - 1, (i + u) * 0.006))
    }
    const z = 0.303 * s
    box(g, dark, 0, 0.12, z, 0.09, 0.02, 0.108, 0.008)
    rod(g, steel, [-0.107, 0.047, z], [0.107, 0.047, z], 0.012)
    rod(g, steel, [0, 0.047, z], [0, 0.115, z + 0.038 * s], 0.022)
    rod(g, 0xe28b1c, [0, 0.057, z], [0, 0.101, z - 0.028 * s], 0.018)
    for (const d of sides) {
      const wheel = put(g, new T.Group(), d * 0.103, 0.046, z)
      rod(wheel, 0xffcb6a, [-0.022, 0, 0], [0.022, 0, 0], 0.046, 32)
      ring(wheel, 0xbd5426, 0.022 * d, 0, 0, 0.033, 0.003)
      rod(wheel, black, [0.022 * d, 0, 0], [0.024 * d, 0, 0], 0.021, 20)
      rod(wheel, steel, [0.024 * d, 0, 0], [0.029 * d, 0, 0], 0.011, 6)
      batch(wheel)
      wheels.push(wheel)
      for (const t of sides)
        rod(g, steel, [d * 0.031, 0.143, z + t * 0.036], [d * 0.031, 0.151, z + t * 0.036], 0.006, 6)
    }
  }
  parts.radius = 0.046
  batch(g)
}

export function bicycle(g, c, parts, wheels, { box, rod, pipe, tire, put, egg, ring }) {
  const fork = (parts.bikeFork = put(g, new T.Group(), 0, 0, -0.568))
  const bars = put(fork, new T.Group(), 0, 0, 0.568)
  parts.radius = 0.324
  for (const s of sides) {
    const z = s * 0.568
    const wheel = tire(s < 0 ? bars : g, 0, 0.326, z, 0.324, 0.045)
    ring(wheel, dark, 0, 0, 0, 0.296, 0.009)
    for (let j = 0; j < 38; j++) {
      const a = (j * PI) / 19
      box(wheel, 0x272933, 0, 0.32 * cos(a), 0.32 * sin(a), 0.037, 0.01, 0.021).rotation.x = a
    }
    if (s > 0) {
      for (let i = 0; i < 5; i++)
        rod(
          wheel,
          i % 2 ? steel : dark,
          [0.027 + i * 0.006, 0, 0],
          [0.033 + i * 0.006, 0, 0],
          0.069 - 0.006 * i,
          24,
        )
    }
    batch(wheel)
    wheels.push(wheel)
    const parent = s < 0 ? bars : g
    rod(parent, steel, [-0.065, 0.326, z], [0.065, 0.326, z], 0.017)
    rod(parent, steel, [-0.036, 0.326, z], [-0.031, 0.326, z], 0.092, 32)
    ring(parent, black, -0.037, 0.326, z, 0.062, 0.018)
    box(parent, 0xa21f21, -0.058, 0.387, z - 0.056, 0.031, 0.061, 0.042, 0.011)
    const dx = s * 0.055
    rod(bars, dark, [dx, 0.326, -0.568], [dx, 0.659, -0.513], 0.025)
    rod(bars, steel, [dx, 0.632, -0.517], [dx, 0.758, -0.487], 0.016)
    rod(bars, dark, [dx, 0.739, -0.49], [0, 0.76, -0.49], 0.026)
    rod(g, c, [dx, 0.326, 0.568], [s * 0.028, 0.34, 0], 0.017)
    rod(g, c, [dx, 0.326, 0.568], [0, 0.781, 0.114], 0.015)
    rod(bars, black, [0.281 * s, 1.033, -0.446], [0.403 * s, 1.037, -0.442], 0.025)
    rod(bars, steel, [s * 0.268, 1.052, -0.486], [s * 0.394, 1.016, -0.508], 0.009)
    pipe(
      bars,
      black,
      0.006,
      [s * 0.263, 1.044, -0.456],
      [s * 0.144, 0.784, -0.623],
      [s * 0.018, 0.742, -0.582],
      [dx, 0.359, -0.578],
    )
    box(bars, dark, s * 0.267, 1.027, -0.451, 0.048, 0.048, 0.056, 0.014)
  }
  rod(g, dark, [0, 0.72, -0.498], [0, 0.958, -0.431], 0.037)
  pipe(bars, black, 0.023, [0, 0.924, -0.445], [0, 1.018, -0.426], [0, 1.043, -0.439])
  pipe(bars, dark, 0.016, [-0.37, 1.035, -0.442], [0, 1.039, -0.439], [0.375, 1.035, -0.442])
  rod(g, c, [0, 0.34, 0], [0, 0.819, -0.468], 0.038)
  rod(g, c, [0, 0.33, 0], [0, 0.806, 0.128], 0.028)
  rod(g, black, [0, 0.79, 0.122], [0, 0.965, 0.147], 0.018)
  rod(g, c, [0, 0.752, 0.113], [0, 0.892, -0.449], 0.022)
  for (const t of [0.22, 0.34, 0.46, 0.58, 0.7, 0.82])
    rod(
      g,
      black,
      [0, 0.34 + t * 0.479, -t * 0.468],
      [0, 0.34 + (t + 0.027) * 0.479, -(t + 0.027) * 0.468],
      0.039,
    )
  box(g, black, 0, 0.79, 0.126, 0.062, 0.04, 0.058, 0.011)
  egg(g, black, 0, 0.959, 0.181, 0.104, 0.036, 0.105)
  egg(g, black, 0, 0.951, 0.072, 0.051, 0.023, 0.123)
  box(g, 0xe13b22, 0, 0.86, 0.168, 0.083, 0.041, 0.033, 0.011)
  egg(bars, 0xe0a14b, -0.213, 1.074, -0.448, 0.039, 0.032, 0.039)
  box(bars, black, -0.218, 1.044, -0.42, 0.041, 0.019, 0.062)
  box(bars, dark, 0, 1.052, -0.508, 0.089, 0.062, 0.1, 0.021)
  box(bars, 0xeffaff, 0, 1.052, -0.56, 0.076, 0.041, 0.011, 0.005)
  ring(g, steel, 0.065, 0.334, 0, 0.101, 0.009)
  for (let j = 0; j < 5; j++) {
    const a = (2 * j * PI) / 5
    rod(g, black, [0.065, 0.334, 0], [0.065, 0.334 + 0.097 * cos(a), 0.097 * sin(a)], 0.012, 6)
  }
  for (const s of sides) rod(g, dark, [0.065, 0.334 + s * 0.101, 0], [0.057, 0.326 + s * 0.049, 0.568], 0.005)
  rod(g, dark, [0.069, 0.352, 0.563], [0.064, 0.217, 0.502], 0.015)
  ring(g, steel, 0.068, 0.219, 0.502, 0.03, 0.007)
  batch(bars)
  batch(g)
}
