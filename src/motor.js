import { trail } from './trail'
import { bebek } from './bebek'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { texture } from './world'
const { PI, cos, sin, pow, sign, abs } = Math
const sides = [-1, 1],
  black = 0x15171a,
  alloy = 0x4c5056,
  orange = 0xf58c0f
const metal = (color, metalness = 0.68, roughness = 0.29) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide })
const steel = metal(0xbfc6c8, 0.84, 0.21),
  bronze = metal(0xb17a38),
  tire = metal(0x16171a, 0.03, 0.82)
// A single repeating tread follows each rotating hub, including the UV seam at the crown.
const tread = texture(
  1024,
  256,
  (c) => {
    c.fillStyle = '#cacaca'
    c.fillRect(0, 0, 1024, 256)
    c.lineCap = 'round'
    c.strokeStyle = '#292929'
    c.lineWidth = 4
    for (let x = -32; x <= 1024; x += 32) {
      for (const side of [-1, 1]) {
        const y = side < 0 ? 256 : 0
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 11, y + side * 16)
        c.lineTo(x + 14, y + side * 33)
        c.lineTo(x + 23, y + side * 49)
        c.stroke()
        c.beginPath()
        c.moveTo(x + 24, y + side * 20)
        c.lineTo(x + 31, y + side * 36)
        c.stroke()
      }
    }
  },
  true,
)
tread.anisotropy = 4
tire.color.set(0x29292d)
tire.map = tire.bumpMap = tread
tire.bumpScale = 0.0025

// Match the longitudinal stripes to the curved body sections, without floating decals.
function pinstripe(paint, step, race) {
  const material = paint.clone()
  material.color.set(0xffffff)
  material.map = texture(1024, 512, (c) => {
    c.fillStyle = '#' + paint.color.getHexString()
    c.fillRect(0, 0, 1024, 512)
    const accent = step ? '#fff1c9' : race ? '#fff6ea' : '#ffc447'
    for (const x of [0, 512, 1024]) {
      const sign = x === 512 ? -1 : 1
      c.save()
      c.translate(x, 0)
      c.scale(sign, 1)
      c.beginPath()
      c.moveTo(-50, 52)
      c.bezierCurveTo(-102, 169, -32, 384, 79, 474)
      c.bezierCurveTo(38, 319, 11, 241, -50, 52)
      c.fillStyle = step ? accent : '#191931'
      c.fill()
      c.strokeStyle = step ? '#edb35d' : accent
      c.lineWidth = 6
      c.stroke()
      c.restore()
    }
    if (!step) {
      c.fillStyle = '#171823'
      c.fillRect(221, 0, 70, 512)
      c.fillStyle = accent
      for (const x of [209, 297]) c.fillRect(x, 0, 6, 512)
    }
  })
  material.map.anisotropy = 4
  return material
}
const led = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe5fbff, emissiveIntensity: 1.35 })
// Batch the rigid fittings by finish. Keep hubs, instrumentation and steering independent.
export function batch(parent, palette, vertexPaint) {
  const byMaterial = new Map()
  for (const mesh of parent.children.slice()) {
    if (!mesh.isMesh || mesh.material.transparent) continue
    // Transit paint differs only in base colour. Preserve it in linear RGB
    // while keeping moving parts, signs, glass and emissive materials separate.
    const paint = mesh.material
    const m = palette && palette.get(paint.userData.tint) === paint ? vertexPaint : paint
    if (!byMaterial.has(m)) byMaterial.set(m, [])
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    if (m !== paint) {
      const colours = new Float32Array(geo.attributes.position.count * 3)
      for (let i = 0; i < colours.length; i += 3) paint.color.toArray(colours, i)
      geo.setAttribute('color', new T.BufferAttribute(colours, 3))
    }
    mesh.updateMatrix()
    byMaterial.get(m).push(geo.applyMatrix4(mesh.matrix))
    parent.remove(mesh)
  }
  for (const [m, list] of byMaterial) {
    const o = new T.Mesh(mergeGeometries(list), m)
    o.castShadow = o.receiveShadow = true
    parent.add(o)
  }
}

export function motor(g, id, colour, brake, wheels, parts, kit) {
  const { part, put, rod, ring, pipe, egg, box, label } = kit
  const race = id === 2,
    step = id === 1
  const paint = new T.MeshPhysicalMaterial({
    color: colour,
    roughness: 0.21,
    metalness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.13,
    side: T.DoubleSide,
  })
  const striped = id === 12 || id === 13 ? null : pinstripe(paint, step, race)
  const leather = metal(step ? 0x633825 : race ? 0x19191e : 0x40261f, 0.02, 0.74)
  const trim = step ? steel : race ? 0xf13429 : 0xebae2a
  const axle = id === 12 ? .627 : step ? 0.637 : 0.699
  const r = (parts.radius = id === 12 ? .292 : step ? 0.285 : 0.321)
  const fork = (parts.fork = put(g, new T.Group(), 0, 0, -axle))
  const upright = put(fork, new T.Group(), 0, 0, axle)
  const body = put(g, new T.Group(), 0, 0, 0)
  function surface(parent, material, rows, cols, point, reverse = false) {
    const pos = [],
      uv = [],
      indices = []
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows
        pos.push(...point(u, v))
        uv.push(reverse ? 1 - u : u, 1 - v)
        const k = j * (cols + 1) + i
        if (i && j) indices.push(k - cols - 2, k - cols - 1, k, k, k - 1, k - cols - 2)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const o = part(parent, geo, material, 0, 0, 0)
    o.material.side = T.DoubleSide
    return o
  }
  // A cross section is [longitudinal position, centre height, half width, half height].
  function loft(parent, m, sections, exponent = 0.78) {
    const curve = new T.CatmullRomCurve3(
      sections.map(([z, y, w]) => new T.Vector3(z, y, w)),
      false,
      'catmullrom',
      0.32,
    )
    const heights = new T.CatmullRomCurve3(
      sections.map((p, i) => new T.Vector3(i, p[3], 0)),
      false,
      'catmullrom',
      0.32,
    )
    const smooth = (n) => sign(n) * pow(abs(n), exponent)
    surface(parent, m, sections.length * 5, 36, (u, v) => {
      const a = 2 * PI * u,
        p = curve.getPoint(v)
      return [p.z * smooth(cos(a)), p.y + heights.getPoint(v).y * smooth(sin(a)), p.x]
    })
  }
  function disk(parent, m, x, y, z, r, h) {
    rod(parent, m, [x - h / 2, y, z], [x + h / 2, y, z], r, r < 0.012 ? 8 : r < 0.04 ? 16 : 40)
  }
  function hoop(parent, m, x, y, z, r, t) {
    const o = part(parent, new T.TorusGeometry(r, t, 12, 64), m, x, y, z)
    o.rotation.y = PI / 2
    return o
  }
  if (id === 13) {
    g.remove(fork, body)
    return trail(g, brake, wheels, parts, { ...kit, paint, tire, steel, loft, surface, disk })
  }
  if (id === 12) return bebek(body, upright, brake, wheels, parts, { ...kit, paint, tire, steel, loft, surface, disk })
  for (const front of [true, false]) {
    const z = front ? -axle : axle
    const hub = put(front ? upright : body, new T.Group(), 0, r, z)
    wheels.push(hub)
    const width = step ? 0.058 : front ? 0.068 : race ? 0.103 : 0.079
    const rim = step ? 0.18 : 0.222
    surface(hub, tire, 24, 72, (u, v) => {
      const a = u * PI * 2,
        b = v * PI * 2
      const rad = (r + rim) / 2 + (cos(b) * (r - rim)) / 2
      return [width * sin(b), rad * cos(a), rad * sin(a)]
    })
    for (let s of sides) {
      hoop(hub, black, s * width * 0.76, 0, 0, rim + 0.008, 0.018)
      hoop(hub, trim, s * width * 0.93, 0, 0, rim + 0.003, 0.004)
      hoop(hub, 0x28282b, s * width, 0, 0, (r + rim) / 2, 0.0025)
      // Two rows of drilled rotor holes and ABS carrier
      const size = front ? (step ? 0.109 : 0.147) : 0.102
      const x = s * (width + 0.011)
      if (front || s === 1) {
        disk(hub, steel, x, 0, 0, size, 0.006)
        disk(hub, alloy, x + s * 0.004, 0, 0, size * 0.697, 0.005)
        for (let j = 0; j < 30; j++) {
          const a = (j * PI) / 15,
            rr = size * (j % 2 ? 0.81 : 0.925)
          disk(hub, black, x + s * 0.004, cos(a) * rr, sin(a) * rr, 0.005, 0.002)
        }
        for (let j = 0; j < 7; j++) {
          const a = (j * PI * 2) / 7,
            rr = size * 0.565
          disk(hub, bronze, x + s * 0.007, cos(a) * rr, sin(a) * rr, 0.009, 0.006)
        }
        box(
          front ? upright : body,
          race ? 0xc42b1e : alloy,
          x + s * 0.012,
          r + 0.052,
          z + size * 0.82,
          0.045,
          0.109,
          0.054,
          0.015,
        ).rotation.x = 0.32
      } else {
        disk(hub, bronze, x, 0, 0, 0.111, 0.015)
        hoop(hub, black, x, 0, 0, 0.112, 0.009)
        for (let d of [-1, 1]) rod(body, alloy, [x, 0.383 + d * 0.046, 0.006], [x, r + d * 0.112, z], 0.009)
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      for (let s of sides)
        rod(
          hub,
          step ? alloy : 0x292a30,
          [0, 0.033 * cos(a), 0.033 * sin(a)],
          [0, rim * cos(a + s * 0.23), rim * sin(a + s * 0.23)],
          0.013,
          7,
        )
    }
    disk(hub, black, 0, 0, 0, 0.046, width * 2.45)
    disk(hub, steel, 0, 0, 0, 0.024, width * 2.97)
    batch(hub)
  }
  // Front mudguard, fork sliders, braided line, brake levers and mirrors.
  surface(upright, paint, 24, 14, (u, v) => {
    const a = (v - 0.54) * 2.31,
      b = (u - 0.5) * 2.58,
      rad = r - 0.01 + 0.056 * cos(b)
    return [0.102 * sin(b), r + cos(a) * rad, -axle + sin(a) * rad]
  })
  for (const s of sides) {
    const x = s * 0.109
    pipe(
      upright,
      alloy,
      0.016,
      [s * 0.094, r + 0.292, -axle - 0.089],
      [x, r + 0.161, -axle + 0.048],
      [x, r + 0.072, -axle + 0.031],
    )
    pipe(
      upright,
      paint,
      0.029,
      [s * 0.078, r + 0.319, -axle - 0.018],
      [x, r + 0.28, -axle + 0.068],
      [x, r + 0.19, -axle + 0.077],
    )
    rod(upright, steel, [x, r, -axle], [x, 0.98, -0.445], 0.022)
    rod(upright, step ? alloy : bronze, [x, 0.562, -axle + 0.092], [x, 1, -0.443], 0.033)
    rod(upright, alloy, [x, r - 0.014, -axle - 0.004], [x, r + 0.119, -axle + 0.042], 0.033)
    disk(upright, steel, x + s * 0.032, r, -axle, 0.016, 0.014)
    pipe(
      upright,
      black,
      0.008,
      [x, 0.382, -axle + 0.133],
      [x * 1.16, 0.685, -0.613],
      [x, 0.939, -0.418],
      [s * 0.278, 1.034, -0.465],
    )
    pipe(upright, black, 0.018, [0, 0.972, -0.47], [s * 0.183, 1.034, -0.48], [s * 0.41, 1.038, -0.43])
    rod(upright, black, [s * 0.283, 1.034, -0.455], [s * 0.418, 1.038, -0.427], 0.026)
    rod(upright, steel, [s * 0.409, 1.038, -0.429], [s * 0.435, 1.039, -0.424], 0.022)
    box(upright, alloy, s * 0.269, 1.039, -0.464, 0.053, 0.073, 0.077, 0.014)
    box(upright, s > 0 ? 0xb21b16 : black, s * 0.27, 1.057, -0.42, 0.029, 0.022, 0.009, 0.003)
    pipe(
      upright,
      steel,
      0.008,
      [s * 0.252, 1.04, -0.478],
      [s * 0.299, 1.043, -0.544],
      [s * 0.418, 1.031, -0.519],
    )
    const anchor = race ? [s * 0.178, 1.021, -0.729] : [s * 0.248, 1.044, -0.474]
    const mirror = race ? [s * 0.392, 1.132, -0.683] : [s * 0.396, 1.27, -0.53]
    rod(race ? body : upright, step ? steel : black, anchor, mirror, race ? 0.019 : 0.011)
    const [mx, my, mz] = mirror
    egg(
      race ? body : upright,
      step ? steel : black,
      mx,
      my,
      mz,
      step ? 0.073 : 0.102,
      step ? 0.073 : 0.047,
      0.041,
    )
    egg(race ? body : upright, steel, mx, my, mz + 0.022, step ? 0.066 : 0.091, step ? 0.066 : 0.041, 0.024)
  }
  rod(upright, black, [-0.152, 0.967, -0.459], [0.152, 0.967, -0.459], 0.044)
  const screen = (parts.display = texture(256, 128, () => {}))
  const gauge = new T.MeshBasicMaterial({ map: screen })
  box(upright, black, 0, 1.079, -0.522, 0.235, 0.137, 0.069, 0.025).rotation.x = -0.68
  part(upright, new T.PlaneGeometry(0.194, 0.092), gauge, 0, 1.104, -0.491).rotation.x = -0.68
  for (const s of sides) {
    // Box-section swingarm, exposed spring and machined footrests.
    const x = s * 0.135
    rod(body, alloy, [x, r, axle], [s * 0.143, 0.419, 0.035], 0.054, 6)
    disk(body, steel, x + s * 0.048, r, axle, 0.022, 0.014)
    const springX = race ? 0 : s * 0.141
    if (!race || s === 1) {
      const low = new T.Vector3(springX, r + 0.035, race ? 0.472 : 0.607)
      const high = new T.Vector3(springX, 0.713, race ? 0.218 : 0.438)
      rod(body, steel, low.toArray(), high.toArray(), 0.021)
      const points = []
      for (let j = 0; j <= 120; j++) {
        const a = (j * PI) / 6,
          v = low.clone().lerp(high, 0.12 + j * 0.0065)
        points.push(v.add(new T.Vector3(cos(a) * 0.039, sin(a) * 0.019, sin(a) * 0.034)))
      }
      part(
        body,
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 120, 0.008, 6, false),
        race ? orange : 0xf2b91e,
        0,
        0,
        0,
      )
    }
    if (!step) {
      rod(body, alloy, [s * 0.166, 0.535, 0.171], [s * 0.211, 0.331, 0.225], 0.024)
      disk(body, steel, s * 0.237, 0.329, 0.221, 0.016, 0.111)
      rod(body, black, [s * 0.153, 0.589, 0.182], [s * 0.148, 0.879, 0.705], 0.027)
      rod(body, black, [s * 0.148, 0.879, 0.705], [s * 0.128, 0.714, 0.127], 0.02)
    }
  }
  if (!step) {
    // Engine and cooling fins between a pair of triangulated frame spars.
    box(body, alloy, 0, 0.645, -0.115, 0.309, 0.179, 0.297, 0.032)
    for (const s of sides) {
      pipe(
        body,
        black,
        0.021,
        [s * 0.115, 0.688, -0.18],
        [s * 0.121, 0.626, -0.293],
        [s * 0.081, 0.39, -0.261],
      )
      rod(body, alloy, [s * 0.13, 0.654, -0.147], [s * 0.145, 0.849, -0.285], 0.041)
    }
    box(body, black, 0, 0.432, -0.014, 0.365, 0.383, 0.492, 0.087)
    for (let s of sides) {
      for (let j = 0; j < 9; j++)
        box(body, j % 2 ? 0x36373a : alloy, 0, 0.49 + j * 0.021, -0.139, 0.364, 0.009, 0.231, 0.004)
      disk(body, alloy, s * 0.182, 0.413, 0.041, 0.145, 0.046)
      disk(body, 0x282a2e, s * 0.208, 0.413, 0.041, 0.124, 0.025)
      disk(body, bronze, s * 0.222, 0.413, 0.041, 0.075, 0.01)
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4
        disk(body, steel, s * 0.222, 0.413 + 0.105 * cos(a), 0.041 + 0.105 * sin(a), 0.007, 0.01)
      }
      for (let j of [-1, 1]) {
        const x = s * (0.088 + j * 0.033)
        pipe(
          body,
          bronze,
          0.026,
          [x, 0.561, -0.218],
          [x, 0.41, -0.304],
          [x, 0.207, -0.202],
          [x, 0.191, 0.163],
          [0.165, 0.243, 0.293],
        )
      }
      pipe(
        body,
        step ? steel : alloy,
        0.04,
        [s * 0.158, 0.459, 0.188],
        [s * 0.171, 0.723, 0.077],
        [s * 0.146, 0.846, -0.398],
      )
    }
  } else {
    box(body, alloy, -0.098, 0.318, 0.374, 0.192, 0.199, 0.692, 0.098)
    disk(body, black, -0.174, 0.321, 0.14, 0.131, 0.041)
  }
  // Exhaust follows the outside edge of the rear wheel. Rolled end cap and dark bore.
  const tip = step ? 0.865 : race ? 0.803 : 1.158
  const end = (t) => [0.222, 0.244 + (step ? 0.132 : race ? 0.273 : 0.301) * t, 0.202 + (tip - 0.202) * t]
  rod(body, bronze, [0.116, 0.244, 0.179], end(0.26), 0.035)
  rod(body, step ? black : race ? alloy : steel, end(0.21), end(1), 0.079, 32)
  for (let t of [0.24, 0.74, 0.96]) rod(body, step ? alloy : steel, end(t), end(t + 0.031), 0.082, 32)
  rod(body, steel, end(1), end(1.051), 0.058, 28)
  rod(body, black, end(1.05), end(1.054), 0.043, 28)
  if (step) {
    loft(body, striped, [
      [-0.14, 0.56, 0.017, 0.03],
      [-0.07, 0.575, 0.181, 0.166],
      [0.193, 0.581, 0.225, 0.209],
      [0.476, 0.644, 0.221, 0.153],
      [0.731, 0.713, 0.162, 0.081],
      [0.842, 0.731, 0.015, 0.014],
    ])
    loft(body, leather, [
      [-0.087, 0.762, 0.022, 0.011],
      [0.048, 0.781, 0.193, 0.064],
      [0.329, 0.802, 0.201, 0.081],
      [0.611, 0.836, 0.188, 0.057],
      [0.728, 0.81, 0.046, 0.014],
    ])
    box(body, alloy, 0, 0.403, -0.016, 0.336, 0.137, 0.212, 0.052)
    box(body, black, 0, 0.314, -0.209, 0.431, 0.087, 0.527, 0.042)
    loft(body, paint, [
      [-0.716, 0.788, 0.034, 0.033],
      [-0.636, 0.798, 0.191, 0.138],
      [-0.542, 0.737, 0.234, 0.246],
      [-0.416, 0.598, 0.203, 0.33],
      [-0.332, 0.362, 0.17, 0.092],
      [-0.258, 0.324, 0.052, 0.038],
    ])
    for (let s of sides) {
      pipe(
        body,
        steel,
        0.012,
        [0.199 * s, 0.321, -0.075],
        [s * 0.218, 0.331, -0.376],
        [s * 0.228, 0.698, -0.482],
        [s * 0.183, 0.92, -0.558],
      )
      pipe(
        body,
        steel,
        0.013,
        [s * 0.208, 0.535, 0.129],
        [s * 0.219, 0.595, 0.447],
        [s * 0.168, 0.683, 0.706],
      )
      pipe(body, steel, 0.016, [s * 0.175, 0.74, 0.535], [s * 0.178, 0.82, 0.768], [0, 0.83, 0.834])
      // Recess the lens into the apron and angle it with the swept-back shell.
      egg(body, steel, s * 0.135, 0.759, -0.639, 0.046, 0.109, 0.049).rotation.x = -0.35
      egg(body, led, s * 0.135, 0.762, -0.656, 0.033, 0.086, 0.043).rotation.x = -0.35
    }
  } else {
    loft(body, striped, [
      [-0.489, 0.87, 0.05, 0.044],
      [-0.41, 0.905, 0.194, 0.136],
      [-0.242, 0.925, 0.226, 0.177],
      [-0.096, 0.895, 0.213, 0.164],
      [0.088, 0.812, 0.144, 0.076],
      [0.147, 0.794, 0.053, 0.016],
    ])
    rod(body, steel, [0, 1.083, -0.213], [0, 1.104, -0.213], 0.075, 32)
    rod(body, alloy, [0, 1.104, -0.213], [0, 1.106, -0.213], 0.053, 32)
    if (!race) {
      loft(
        body,
        paint,
        [
          [0.023, 0.764, 0.122, 0.032],
          [0.24, 0.738, 0.167, 0.073],
          [0.502, 0.782, 0.166, 0.066],
          [0.74, 0.802, 0.141, 0.068],
          [0.847, 0.821, 0.042, 0.026],
        ],
        0.58,
      )
      loft(
        body,
        leather,
        [
          [0.015, 0.814, 0.072, 0.016],
          [0.132, 0.807, 0.158, 0.056],
          [0.342, 0.827, 0.165, 0.061],
          [0.603, 0.855, 0.154, 0.063],
          [0.736, 0.868, 0.133, 0.049],
          [0.814, 0.87, 0.03, 0.014],
        ],
        0.65,
      )
    } else {
      loft(
        body,
        paint,
        [
          [0.036, 0.768, 0.097, 0.029],
          [0.224, 0.728, 0.164, 0.069],
          [0.441, 0.811, 0.168, 0.071],
          [0.696, 0.89, 0.136, 0.076],
          [0.909, 0.942, 0.054, 0.019],
          [0.922, 0.948, 0.006, 0.004],
        ],
        0.59,
      )
      loft(body, leather, [
        [0.027, 0.822, 0.071, 0.011],
        [0.153, 0.815, 0.153, 0.046],
        [0.285, 0.829, 0.169, 0.052],
        [0.442, 0.901, 0.152, 0.067],
        [0.674, 0.969, 0.112, 0.034],
        [0.787, 0.969, 0.026, 0.007],
      ])
      for (const s of sides)
        pipe(body, trim, 0.009, [s * 0.157, 0.755, 0.279], [s * 0.168, 0.821, 0.45], [s * 0.127, 0.911, 0.74])
    }
  }
  if (!step) {
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3
      rod(
        body,
        black,
        [0.063 * cos(a), 1.103, -0.213 + 0.063 * sin(a)],
        [0.063 * cos(a), 1.107, -0.213 + 0.063 * sin(a)],
        0.005,
        6,
      )
    }
    box(body, steel, 0, 1.108, -0.213, 0.05, 0.005, 0.024)
  }
  if (!race) {
    const y = step ? 1.061 : 0.919,
      z = step ? -0.714 : -0.798
    egg(upright, step ? paint : black, 0, y, z + 0.189, 0.167, 0.151, 0.141)
    for (const [c, off, rad] of [
      [steel, 0.066, 0.143],
      [black, 0.032, 0.128],
      [led, 0.027, 0.106],
      [alloy, 0.02, 0.083],
      [steel, 0.017, 0.078],
    ]) {
      rod(upright, c, [0, y, z + off + 0.041], [0, y, z + off], rad, 48)
    }
    // Projector pair behind a raised chrome bezel and a fluted lens.
    ring(upright, steel, 0, y, z + 0.027, 0.116, 0.007, 'z')
    for (const d of [-1, 1]) {
      const h = y + d * 0.039
      egg(upright, black, 0, h, z + 0.013, 0.057, 0.032, 0.014)
      egg(upright, led, 0, h, z + 0.002, 0.039, 0.024, 0.011)
      for (const s of sides)
        rod(upright, steel, [s * 0.052, h, z + 0.011], [s * 0.07, h, z + 0.011], 0.004, 6)
    }
    rod(upright, led, [-0.082, y, z + 0.013], [0.082, y, z + 0.013], 0.009)
    for (const s of sides) {
      rod(upright, black, [s * 0.085, y - 0.081, z + 0.12], [s * 0.216, y - 0.081, z + 0.12], 0.016)
      egg(upright, orange, s * 0.207, y - 0.081, z + 0.109, 0.046, 0.026, 0.032)
    }
  } else {
    const livery = texture(1024, 768, (c) => {
      c.fillStyle = '#cb1117'
      c.fillRect(0, 0, 1024, 768)
      const stripe = (colour, ...p) => {
        c.fillStyle = colour
        c.beginPath()
        for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
        c.closePath()
        c.fill()
      }
      stripe('#f4efe3', 0, 132, 1024, 0, 1024, 186, 0, 427)
      stripe('#161c26', 0, 401, 1024, 128, 1024, 329, 0, 451)
      stripe('#1c222a', 0, 700, 1024, 534, 1024, 768, 0, 768)
      stripe('#fff3dc', 0, 677, 1024, 512, 1024, 529, 0, 690)
      c.fillStyle = '#201f26'
      c.font = 'italic 900 211px Arial'
      c.save()
      c.translate(176, 302)
      c.transform(1.14, 0, 0.79, 1, 0, 0)
      c.fillText('27', 0, 0)
      c.restore()
      c.fillStyle = '#fff9ea'
    })
    livery.anisotropy = 8
    const fairing = new T.MeshStandardMaterial({
      map: livery,
      metalness: 0.29,
      roughness: 0.26,
      side: T.DoubleSide,
    })
    for (const s of sides) {
      // Each row spans leading edge, curved waist and rear cutout of one fairing.
      const ribs = [
        [
          [0.227, 0.916, -0.737],
          [0.248, 0.899, -0.536],
          [0.223, 0.861, -0.313],
        ],
        [
          [0.237, 0.831, -0.656],
          [0.283, 0.806, -0.44],
          [0.234, 0.756, -0.126],
        ],
        [
          [0.167, 0.698, -0.448],
          [0.248, 0.674, -0.277],
          [0.223, 0.64, -0.028],
        ],
        [
          [0.159, 0.43, -0.351],
          [0.223, 0.444, -0.231],
          [0.202, 0.435, -0.085],
        ],
        [
          [0.152, 0.294, -0.328],
          [0.226, 0.27, -0.139],
          [0.19, 0.257, 0.244],
        ],
        [
          [0.11, 0.198, -0.247],
          [0.161, 0.169, -0.043],
          [0.127, 0.186, 0.279],
        ],
      ].map((row) => new T.CatmullRomCurve3(row.map(([x, y, z]) => new T.Vector3(s * x, y, z))))
      surface(
        body,
        fairing,
        32,
        18,
        (u, v) => new T.CatmullRomCurve3(ribs.map((r) => r.getPoint(u))).getPoint(v).toArray(),
        s > 0,
      )
      for (let j = 0; j < 3; j++)
        pipe(
          body,
          black,
          0.012,
          [s * 0.248, 0.673 - 0.032 * j, -0.291],
          [s * 0.251, 0.701 - 0.032 * j, -0.206],
          [s * 0.22, 0.711 - 0.032 * j, -0.147],
        )
    }
    loft(
      body,
      paint,
      [
        [-1.044, 0.856, 0.013, 0.016],
        [-0.984, 0.88, 0.134, 0.064],
        [-0.867, 0.921, 0.226, 0.091],
        [-0.712, 0.935, 0.251, 0.124],
        [-0.569, 0.91, 0.215, 0.104],
        [-0.439, 0.843, 0.138, 0.054],
      ],
      0.68,
    )
    const glass = new T.MeshPhysicalMaterial({
      color: 0x384c59,
      transparent: true,
      opacity: 0.71,
      side: T.DoubleSide,
      roughness: 0.09,
      metalness: 0.29,
    })
    surface(body, glass, 16, 22, (u, v) => {
      const i = 2 * u - 1
      return [
        i * (0.199 - 0.042 * v),
        0.907 + 0.169 * (1 - i * i) + v * 0.192,
        -0.873 + 0.325 * v + i * i * 0.12,
      ]
    })
    for (const s of sides) {
      pipe(
        body,
        black,
        0.044,
        [0.055 * s, 0.878, -1.009],
        [0.143 * s, 0.916, -0.973],
        [0.216 * s, 0.965, -0.878],
      )
      pipe(
        body,
        led,
        0.013,
        [0.051 * s, 0.876, -1.053],
        [0.156 * s, 0.912, -1.014],
        [0.232 * s, 0.967, -0.917],
      )
      egg(body, steel, s * 0.148, 0.931, -0.987, 0.028, 0.024, 0.028)
      pipe(
        body,
        black,
        0.012,
        [s * 0.195, 0.947, -0.737],
        [s * 0.178, 1.032, -0.589],
        [s * 0.157, 1.099, -0.428],
      )
    }
  }
  // Small fittings follow steering, wheel and chassis separately.
  for (const s of sides) {
    for (let j = 0; j < 10; j++)
      disk(upright, 0x303133, s * (0.3 + j * 0.011), 1.037, -0.453 + j * 0.002, 0.027, 0.004)
    rod(upright, black, [s * 0.245, 1.056, -0.487], [s * 0.249, 1.119, -0.489], 0.014)
    box(upright, alloy, s * 0.245, 1.107, -0.488, 0.078, 0.038, 0.064, 0.008)
    for (const x of [0.22, 0.267])
      rod(upright, steel, [x * s, 1.124, -0.488], [x * s, 1.131, -0.488], 0.006, 6)
    for (let k = 0; k < 5; k++)
      disk(upright, black, s * 0.108, r + 0.116 + k * 0.021, -axle + 0.04 + k * 0.008, 0.031, 0.008)
    // Shield the exposed part of the rear tyre.
    if (!step) {
      rod(body, alloy, [s * 0.144, 0.339, axle - 0.034], [s * 0.095, 0.631, axle - 0.169], 0.014)
      pipe(body, black, 0.008, [s * 0.149, 0.364, axle], [s * 0.156, 0.422, 0.436], [s * 0.172, 0.478, 0.117])
    }
  }
  if (!step)
    surface(body, black, 9, 12, (u, v) => {
      const a = (v - 0.7) * 1.64
      const rad = 0.366 - 0.029 * (2 * u - 1) ** 2
      return [(u - 0.5) * 0.237, r + cos(a) * rad, axle + sin(a) * rad]
    })
  // Fluted exhaust shield, socket fasteners and brushed outlet lip.
  for (let j = 0; j < 3; j++) {
    const a = end(0.343),
      b = end(0.815)
    const y = (j - 1) * 0.026
    rod(body, step ? steel : alloy, [0.301, a[1] + y, a[2]], [0.301, b[1] + y, b[2]], 0.008, 7)
  }
  for (const t of [0.318, 0.837]) disk(body, bronze, 0.304, end(t)[1], end(t)[2], 0.011, 0.012)
  if (step) {
    // Footboard inserts, apron crest and louvres in the classic pressed-steel shell.
    for (const s of sides) {
      for (let i = 0; i < 4; i++)
        box(body, alloy, s * (0.074 + i * 0.034), 0.358, -0.218, 0.013, 0.009, 0.381)
      for (let i = 0; i < 4; i++) {
        const z = 0.273 + i * 0.043
        rod(body, steel, [s * 0.218, 0.608, z], [s * 0.212, 0.682, z + 0.032], 0.009)
        rod(body, black, [s * 0.22, 0.614, z - 0.011], [s * 0.214, 0.678, z + 0.019], 0.005)
      }
      pipe(
        body,
        0xd5b387,
        0.004,
        [s * 0.174, 0.789, 0.041],
        [s * 0.202, 0.831, 0.256],
        [s * 0.198, 0.861, 0.494],
        [s * 0.172, 0.856, 0.643],
      )
      pipe(
        body,
        steel,
        0.009,
        [s * 0.149, 0.777, 0.469],
        [s * 0.201, 0.832, 0.596],
        [s * 0.157, 0.847, 0.778],
        [0, 0.846, 0.831],
      )
    }
    loft(body, 0xfff1cc, [
      [-0.742, 0.798, 0.023, 0.071],
      [-0.729, 0.784, 0.046, 0.105],
      [-0.69, 0.761, 0.061, 0.124],
      [-0.655, 0.758, 0.05, 0.109],
    ])
    for (let j = 0; j < 4; j++) box(body, black, 0, 0.757 + j * 0.024, -0.745, 0.057, 0.009, 0.01)
    egg(body, 0xb82126, 0, 0.868, -0.727, 0.021, 0.022, 0.012)
    for (let i = 0; i < 7; i++)
      disk(
        body,
        steel,
        -0.2,
        0.321 + 0.1 * cos((i * PI * 2) / 7),
        0.14 + 0.1 * sin((i * PI * 2) / 7),
        0.007,
        0.014,
      )
  } else if (race) {
    // Side aero blades, instrument cowl, intake edges and fairing hardware.
    for (const s of sides) {
      for (const y of [0.81, 0.766]) {
        surface(body, black, 5, 7, (u, v) => [
          s * (0.22 + 0.124 * u),
          y - 0.047 * u + 0.019 * sin(v * PI),
          -0.72 + 0.119 * u + 0.163 * v,
        ])
        rod(body, trim, [s * 0.344, y - 0.047, -0.602], [s * 0.344, y - 0.047, -0.438], 0.006, 6)
      }
      pipe(
        body,
        black,
        0.01,
        [s * 0.019, 0.83, -1.015],
        [s * 0.138, 0.834, -0.948],
        [s * 0.226, 0.861, -0.79],
      )
      for (const [x, y, z] of [
        [0.238, 0.88, -0.647],
        [0.247, 0.804, -0.218],
        [0.22, 0.457, -0.121],
        [0.209, 0.303, 0.155],
      ])
        disk(body, steel, x * s, y, z, 0.009, 0.012)
      pipe(body, black, 0.009, [s * 0.129, 0.721, 0.397], [s * 0.155, 0.784, 0.607], [s * 0.105, 0.824, 0.75])
      egg(body, black, 0.181 * s, 0.905, -0.085, 0.034, 0.07, 0.123)
      egg(body, led, s * 0.147, 0.909, -1.008, 0.027, 0.022, 0.023)
    }
    box(body, black, 0, 0.795, -0.805, 0.292, 0.069, 0.161, 0.026)
    for (let k = -3; k <= 3; k++) box(body, alloy, 0.03 * k, 0.798, -0.888, 0.009, 0.057, 0.01)
  } else {
    // Cafe-racer side covers, a stitched saddle and a mesh oil cooler.
    for (const s of sides) {
      egg(body, black, s * 0.157, 0.63, 0.209, 0.042, 0.114, 0.185)
      disk(body, 0xffe5aa, s * 0.196, 0.633, 0.207, 0.086, 0.012)
      const badge = label(body, '82', s * 0.204, 0.631, 0.207, 0.127, 0.066, '#ffe5aa', '#211c2b')
      badge.rotation.y = (s * PI) / 2
      pipe(
        body,
        bronze,
        0.009,
        [s * 0.146, 0.731, 0.074],
        [s * 0.163, 0.759, 0.381],
        [s * 0.142, 0.813, 0.669],
      )
      rod(body, black, [s * 0.107, 0.725, -0.398], [s * 0.133, 0.463, -0.349], 0.02)
      for (let k = 0; k < 8; k++)
        rod(
          upright,
          black,
          [s * 0.11, 0.44 + k * 0.018, -0.658 + k * 0.006],
          [s * 0.11, 0.45 + k * 0.018, -0.655 + k * 0.006],
          0.036,
        )
    }
    box(body, black, 0, 0.623, -0.355, 0.322, 0.231, 0.06, 0.015).rotation.x = -0.19
    for (let i = 0; i < 11; i++)
      box(body, alloy, 0, 0.523 + i * 0.019, -0.37 - i * 0.0036, 0.297, 0.006, 0.014)
    for (let j = 0; j < 9; j++) {
      const z = 0.182 + 0.052 * j
      pipe(
        body,
        0x503129,
        0.006,
        [-0.149, 0.819 + (0.053 * j) / 9, z],
        [0, 0.869 + (0.057 * j) / 9, z],
        [0.149, 0.819 + (0.053 * j) / 9, z],
      )
    }
  }
  const tail = step ? 0.726 : race ? 0.913 : 0.798
  box(body, black, 0, tail, 0.812, 0.223, 0.082, 0.097, 0.033)
  box(body, brake, 0, tail, 0.854, 0.229, 0.057, 0.076, 0.023)
  rod(body, black, [0, tail, 0.747], [0, tail - 0.225, 1.039], 0.037)
  box(body, black, 0, tail - 0.25, 1.04, 0.26, 0.123, 0.017, 0.006)
  label(
    body,
    step ? 'AD  5182  RA' : race ? 'AD  2727  NO' : 'AD  8282  SO',
    0,
    tail - 0.25,
    1.052,
    0.245,
    0.093,
  )
  for (const s of sides) {
    rod(body, black, [0, tail - 0.177, 0.975], [0.161 * s, tail - 0.177, 0.975], 0.014)
    egg(body, orange, 0.16 * s, tail - 0.177, 0.975, 0.037, 0.022, 0.034)
  }
  batch(body)
  batch(upright)
}
