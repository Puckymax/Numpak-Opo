import * as T from 'three'
import { vehicle } from './vehicles'
import { stationSite, plot, lane } from './spbu.mjs'
import { grades } from './fuel.mjs'

// Custom forecourt on the surveyed lot. Separate instanced structural and
// short-range batches so labels, hoses and fittings never cast city shadows.
export function buildStation(scene, { texture, lamp, furniture, compact, paving }) {
  const site = stationSite()
  const root = new T.Group(),
    close = new T.Group(),
    detail = new T.Group()
  root.name = 'SPBU Manahan'
  root.position.set(site.x, 0, site.z)
  root.rotation.y = site.yaw
  scene.add(root)
  root.add(close)
  close.add(detail)
  const white = 0xf4f4f0,
    grey = 0xa4a8aa,
    red = 0xdb1826,
    navy = 0x143354,
    ink = 0x18212e,
    black = 0x151619,
    amber = 0xffbc25,
    green = 0x009165
  const body = new T.MeshLambertMaterial()
  const paint = new T.MeshLambertMaterial()
  const lampGlow = new T.MeshBasicMaterial({ toneMapped: false })
  const night = { value: 0 }
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.night = night
    shader.fragmentShader =
      'uniform float night;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     outgoingLight+=diffuseColor.rgb*vec3(.88,.95,1.)*(.13+.43*night);
     #include <opaque_fragment>`,
      )
  }
  const sets = new Map(),
    cube = new T.BoxGeometry(),
    rod = new T.CylinderGeometry(1, 1, 1, 8),
    matrix = new T.Matrix4(),
    rgb = new T.Color()
  function instance(group, mat, geometry, transform, c) {
    const key = [group.id, mat.id, geometry.id].join()
    if (!sets.has(key)) sets.set(key, { group, mat, geometry, parts: [] })
    sets.get(key).parts.push([transform.clone(), c])
  }
  function box(x, y, z, w, h, l, c, group = close, mat = paint, turn = 0) {
    instance(
      group,
      mat,
      cube,
      matrix
        .makeRotationY(turn)
        .scale(new T.Vector3(w, h, l))
        .setPosition(x, y + h / 2, z),
      c,
    )
  }
  const wall = (...p) => box(...p, root, body)
  const trim = (...p) => box(...p, detail)
  const lit = (...p) => box(...p, close, lampGlow)
  function solid(x, z, w, l, h, base = 0) {
    furniture.rectangle(...site.at(x, z), site.a, site.b, w / 2, l / 2, h, base)
    if (base < 3) site.obstacles.push([x, z, w / 2, l / 2])
  }
  const vec = (p) => new T.Vector3(...p)
  const up = new T.Vector3(0, 1, 0)
  function tube(p, q, r, c, group = detail) {
    const delta = vec(q).sub(vec(p))
    const quat = new T.Quaternion().setFromUnitVectors(up, delta.clone().normalize())
    matrix.compose(vec(p).lerp(vec(q), 0.5), quat, new T.Vector3(r, delta.length(), r))
    instance(group, paint, rod, matrix, c)
  }
  const light = (x, y, z) => {
    const [u, v] = site.at(x, z)
    lamp([u, y, v], 'market')
  }
  const coords = [],
    uv = [],
    tiles = {}
  const atlas = texture(2048, 1024, (c) => {
    function panel(id, x, y, w, h, bg, text, color, size) {
      c.fillStyle = bg
      c.fillRect(x, y, w, h)
      c.fillStyle = color
      c.font = '900 ' + size + 'px sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, x + w / 2, y + h * 0.524, w * 0.94)
      tiles[id] = [x + 1, y + 1, w - 2, h - 2]
    }
    panel('title', 0, 0, 1536, 196, '#ce1426', 'SPBU   MANAHAN', '#ffffff', 153)
    panel('code', 1536, 0, 512, 196, '#ce1426', '44.571.21', '#fff', 94)
    panel('left', 0, 196, 640, 150, '#00529d', '01   MOBIL  •  MOTOR', '#fff', 66)
    panel('right', 640, 196, 640, 150, '#07745a', '02   SEPEDA MOTOR', '#fff', 65)
    panel('stop', 1280, 196, 768, 150, '#be1722', 'MATIKAN MESIN', '#fff', 79)
    panel('office', 0, 346, 800, 128, '#17406a', 'KANTOR   •   TOILET', '#fff', 72)
    panel('in', 800, 346, 610, 128, '#07745a', 'MASUK   ←', '#fff', 81)
    panel('out', 1410, 346, 638, 128, '#125598', 'KELUAR   →', '#fff', 81)
    for (const [i, g] of Object.values(grades).entries()) {
      const y = 474 + i * 108
      panel('p' + i, 0, y, 816, 108, '#0b2035', '', '#fff', 68)
      c.textAlign = 'left'
      c.fillStyle = g.color
      c.fillText(g.name, 20, y + 56, 437)
      c.textAlign = 'right'
      c.fillStyle = '#fff'
      c.fillText((g.rate * 1000).toLocaleString('id-ID'), 792, y + 56)
    }
    panel('board', 816, 474, 660, 180, '#c91321', 'SPBU', '#fff', 144)
    panel('open', 816, 654, 660, 144, '#123355', '24 JAM', '#fff', 96)
    panel('safety', 816, 798, 660, 216, '#fff', 'DILARANG MEROKOK', '#bd1b20', 65)
    c.fillStyle = '#ce1426'
    c.fillRect(826, 836, 638, 9)
    c.fillRect(826, 976, 638, 9)
    panel('reader', 1476, 474, 572, 540, '#263341', '', '#fff', 68)
    for (const [i, t] of ['RUPIAH', 'LITER', 'Rp / L'].entries()) {
      c.fillStyle = '#bcd7b0'
      c.fillRect(1503, 500 + i * 166, 515, 143)
      c.fillStyle = '#14271e'
      c.font = 'bold 38px sans-serif'
      c.textAlign = 'left'
      c.fillText(t, 1515, 531 + i * 166)
      c.font = 'bold 81px monospace'
      c.textAlign = 'right'
      c.fillText(['0', '0,000', '13.000'][i], 2000, 599 + i * 166)
    }
  })
  atlas.anisotropy = 4
  function sign(id, x, y, z, w, h, angle = 0) {
    const [u, v, a, b] = tiles[id]
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      coords.push(x + (i - 0.5) * w * Math.cos(angle), y + j * h, z - (i - 0.5) * w * Math.sin(angle))
      uv.push((u + i * a) / 2048, 1 - (v + (1 - j) * b) / 1024)
    }
  }
  // Concrete hardstand and joints. Keep the existing OSM driveway and street.
  const apron = new T.BufferGeometry().setFromPoints(
    plot.map(([x, z]) => {
      const [u, d] = site.local(x, z)
      return new T.Vector3(u, 0.036, d)
    }),
  )
  apron.setIndex([0, 2, 1, 0, 3, 2])
  apron.computeVertexNormals()
  const concrete = new T.Color(0xa6a6a0).toArray()
  apron.setAttribute(
    'color',
    new T.Float32BufferAttribute([...concrete, ...concrete, ...concrete, ...concrete], 3),
  )
  const slab = new T.Mesh(apron, paving)
  slab.receiveShadow = true
  root.add(slab)
  for (let i = -3; i < 4; i++) box(i * 3.8, 0.038, i * 1.32, 0.018, 0.002, 33, 0x747777)
  for (let j = -4; j < 5; j++) box(0, 0.038, j * 3.7, 24, 0.002, 0.018, 0x747777, close, paint, -0.32)
  for (const u of [-4.35, 1.72, 8.26]) {
    for (const d of [-9, 9]) box(u, 0.043, d, 0.125, 0.005, 6.8, white)
  }
  for (const u of [lane, 5.29]) {
    for (const d of [-8.3, 8.5]) {
      box(u, 0.049, d, 0.16, 0.007, 1.95, white)
      for (const s of [-1, 1])
        box(u + s * 0.34, 0.049, d - 0.48, 0.19, 0.007, 1.28, white, close, paint, s * 0.57)
    }
    box(u, 0.049, 3.46, 4.18, 0.006, 0.14, amber)
  }
  // Deep red folded fascia, luminous trim and recessed soffit.
  wall(1.85, 5.57, 0, 15.8, 0.37, 12.8, white)
  solid(1.85, 0, 15.8, 12.8, 6.98, 5.57)
  wall(1.85, 5.93, 0, 16.02, 1.08, 13.02, red)
  for (const s of [-1, 1]) {
    lit(1.85, 5.94, 6.53 * s, 16, 0.083, 0.055, white)
    lit(1.85, 6.89, 6.53 * s, 16, 0.072, 0.055, white)
    lit(1.85 + 8.03 * s, 5.94, 0, 0.065, 0.083, 13, white)
    lit(1.85 + 8.03 * s, 6.89, 0, 0.065, 0.072, 13, white)
    const rot = s === 1 ? 0 : Math.PI
    sign('title', 1.83, 6.09, 6.53 * s, 7.1, 0.756, rot)
    sign('code', 1.85 + s * 6.43, 6.16, 6.53 * s, 2.23, 0.57, rot)
    sign('title', 1.85 + 8.032 * s, 6.09, 0, 7.1, 0.756, (s * Math.PI) / 2)
  }
  for (let u = -5; u < 10; u += 1.25) trim(u, 5.554, 0, 0.025, 0.012, 12.5, grey)
  for (const x of [lane, 5.28]) {
    for (const d of [-4.5, 0, 4.5]) {
      box(x, 5.465, d, 2.47, 0.09, 0.55, grey)
      lit(x, 5.45, d, 2.36, 0.022, 0.46, white)
      light(x, 5.37, d)
    }
    for (const s of [-1, 1]) trim(x + s * 1.26, 4.5, 5.5, 0.027, 1.1, 0.027, ink)
    box(x, 3.84, 5.52, 3.45, 0.73, 0.12, navy)
    sign(x === lane ? 'left' : 'right', x, 3.86, 5.59, 3.42, 0.69)
    solid(x, 5.52, 3.45, 0.14, 4.6, 3.84)
  }
  for (const x of [-5.22, 1.75, 8.84]) {
    wall(x, 0.04, 0, 1.43, 0.19, 6.22, grey)
    solid(x, 0, 1.52, 6.28, 2.8)
    for (const s of [-1, 1]) {
      wall(x, 0.22, 2.14 * s, 0.59, 5.4, 0.58, white)
      solid(x, 2.14 * s, 0.6, 0.6, 5.57)
      box(x, 0.225, 2.14 * s, 0.63, 1.11, 0.62, red)
      box(x, 1.31, 2.14 * s, 0.64, 0.11, 0.63, navy)
      for (let i = -2; i <= 2; i++) box(x + i * 0.28, 0.05, 3.12 * s, 0.28, 0.18, 0.038, i % 2 ? ink : amber)
      tube([x - 0.46, 0.22, 2.82 * s], [x - 0.46, 0.97, 2.82 * s], 0.055, amber)
      tube([x + 0.46, 0.22, 2.82 * s], [x + 0.46, 0.97, 2.82 * s], 0.055, amber)
      tube([x - 0.46, 0.97, 2.82 * s], [x + 0.46, 0.97, 2.82 * s], 0.055, amber)
    }
    sign('stop', x, 2.35, 2.45, 1.58, 0.31)
    box(x, 2.34, 2.4, 1.62, 0.34, 0.08, white)
    // Dispenser cabinet with two-sided LCDs, keypad and colour coded nozzles.
    box(x, 0.22, 0, 0.96, 1.96, 1.51, white)
    box(x, 0.22, 0, 1.01, 0.78, 1.55, red)
    box(x, 2.15, 0, 1.06, 0.2, 1.59, navy)
    for (const s of [-1, 1]) {
      const u = x + 0.493 * s
      if (x !== 1.75 || s > 0) sign('reader', u, 1.27, 0, 0.81, 0.69, (s * Math.PI) / 2)
      sign('board', x + 0.512 * s, 0.48, 0, 0.81, 0.24, (s * Math.PI) / 2)
      for (let k = 0; k < 12; k++)
        trim(
          u,
          1.04 + Math.floor(k / 4) * 0.05,
          (k % 4) * 0.06 - 0.1,
          0.025,
          0.035,
          0.048,
          k === 11 ? green : ink,
        )
      const v = x + s * 0.38
      for (let i = 0; i < 12; i++) {
        const arc = (t) => [
          v,
          0.53 + 1.42 * (1 - Math.sin(t * Math.PI)),
          1.12 + 0.306 * Math.cos(t * Math.PI),
        ]
        tube(arc(i / 12), arc((i + 1) / 12), 0.028, black)
      }
      trim(v, 1.27, 0.858, 0.14, 0.39, 0.18, s === 1 ? green : navy)
      tube([v, 1.61, 0.89], [v, 1.76, 0.74], 0.035, grey)
    }
    if (x !== 1.75) sign('reader', x, 1.22, 0.762, 0.68, 0.8)
    tube([x + 0.39, 0.23, 1.85], [x + 0.39, 0.93, 1.85], 0.131, red)
    trim(x + 0.39, 0.92, 1.85, 0.22, 0.08, 0.094, black)
  }
  // Service office, grilles, glazing, door pull and wall-mounted extinguisher.
  wall(-10.1, 0.03, -2, 5.55, 3.59, 16.9, white)
  solid(-10.1, -2, 5.55, 16.9, 3.65)
  wall(-10.1, 3.62, -2, 6.36, 0.36, 17.7, red)
  box(-10.1, 0.24, 6.47, 4.96, 2.43, 0.05, 0x264656)
  for (let k = -2; k <= 2; k++) box(-10.1 + k, 0.25, 6.51, 0.055, 2.48, 0.07, grey)
  sign('office', -10.1, 2.82, 6.48, 5.13, 0.73)
  sign('safety', -7.3, 1.17, 1, 3, 0.78, Math.PI / 2)
  for (const d of [-8, -5, -2]) box(-7.29, 1, d, 0.1, 1.39, 2.37, 0x365865)
  light(-9.98, 3.35, 6.67)
  // Price totem faces both directions of the adjoining road.
  wall(11.04, 0.03, 1, 1.21, 7.68, 0.67, grey)
  solid(11.04, 1, 2.96, 0.86, 7.72)
  wall(11.04, 1.11, 1, 2.94, 6.54, 0.78, navy)
  for (const s of [-1, 1]) {
    const rot = s === 1 ? 0 : Math.PI
    sign('board', 11.04, 6.28, 1 + s * 0.41, 2.91, 1.3, rot)
    sign('open', 11.04, 5.38, 1 + s * 0.41, 2.91, 0.86, rot)
    for (let j = 0; j < 5; j++) sign('p' + j, 11.04, 4.59 - j * 0.69, 1 + s * 0.41, 2.82, 0.61, rot)
    sign(s === 1 ? 'in' : 'out', 11.04, 1.23, 1 + s * 0.41, 2.84, 0.55, rot)
  }
  for (const { group, geometry, mat, parts } of sets.values()) {
    const mesh = new T.InstancedMesh(geometry, mat, parts.length)
    parts.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, rgb.set(c))
    })
    mesh.castShadow = group === root
    mesh.receiveShadow = mat !== lampGlow
    group.add(mesh)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  close.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: atlas })))
  for (const [d, color] of [
    [-1, 0xd6d9d8],
    [2.34, 0xa8292b],
    [5.41, 0x313d46],
    [8.47, 0x314863],
  ]) {
    const { g, brake } = vehicle(1, color, true)
    brake.emissiveIntensity = 1.8
    g.position.set(5.29, 0.045, d)
    g.traverse((o) => (o.castShadow = false))
    close.add(g)
    solid(5.29, d, 0.94, 2.24, 1.72)
  }
  // Only update the two faces of the active dispenser. Keep the main atlas static.
  const lcd = texture(256, 240, () => {})
  lcd.generateMipmaps = false
  lcd.minFilter = T.LinearFilter
  const display = new T.MeshBasicMaterial({ map: lcd })
  const lcdSide = new T.Mesh(new T.PlaneGeometry(0.81, 0.69), display)
  lcdSide.rotation.y = -Math.PI / 2
  lcdSide.position.set(1.255, 1.615, 0)
  const lcdFront = new T.Mesh(new T.PlaneGeometry(0.68, 0.8), display)
  lcdFront.position.set(1.75, 1.62, 0.764)
  close.add(lcdSide, lcdFront)
  const digits = new Intl.NumberFormat('id-ID')
  const volume = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 3 })
  site.readout = (ml, rate) => {
    const c = lcd.image.getContext('2d')
    c.fillStyle = '#263341'
    c.fillRect(0, 0, 256, 240)
    const values = [digits.format(ml * rate), volume.format(ml / 1000), digits.format(rate * 1000)]
    for (const [i, label] of ['RUPIAH', 'LITER', 'Rp / L'].entries()) {
      const y = 9 + i * 76
      c.fillStyle = '#d1e9c3'
      c.fillRect(10, y, 236, 68)
      c.fillStyle = '#192c23'
      c.font = 'bold 18px sans-serif'
      c.textAlign = 'left'
      c.fillText(label, 17, y + 21)
      c.font = 'bold 39px monospace'
      c.textAlign = 'right'
      c.fillText(values[i], 237, y + 60, 216)
    }
    lcd.needsUpdate = true
  }
  site.readout(0, grades.ron92.rate)
  // Flexible line runs from the pump down to the side of the parked vehicle.
  const hose = new T.InstancedMesh(rod, new T.MeshLambertMaterial({ color: 0x1d2228 }), 16)
  hose.frustumCulled = false
  detail.add(hose)
  const gun = new T.Group()
  const grip = new T.Mesh(new T.BoxGeometry(0.19, 0.18, 0.113), new T.MeshLambertMaterial())
  const spout = new T.Mesh(
    new T.CylinderGeometry(0.033, 0.033, 0.32, 10),
    new T.MeshLambertMaterial({ color: 0xbdc7ce }),
  )
  spout.rotation.z = -1.22
  spout.position.set(0.075, 0.025, 0)
  grip.rotation.z = 0.34
  grip.position.set(0.274, 0.093, 0)
  const guard = new T.Mesh(new T.TorusGeometry(0.098, 0.018, 6, 12), hose.material)
  guard.position.set(0.28, 0.018, 0)
  gun.add(grip, spout, guard)
  detail.add(gun)
  site.connect = (end, grade, delta = 0, tilt = 0) => {
    gun.visible = !!end
    hose.visible = !!end
    if (!end) return
    gun.position.copy(vec(end))
    gun.rotation.set(0, delta, tilt, 'YXZ')
    grip.material.color.set(grades[grade].color)
    const tip = new T.Vector3(0.36, 0.07, 0).applyQuaternion(gun.quaternion).add(gun.position)
    const path = new T.CatmullRomCurve3([
      vec([1.23, 1.74, 0.6]),
      vec([0.93, 0.45, 0.84]),
      vec([0.56, 0.23, 0.45 + tip.z * 0.45]),
      vec([tip.x + 0.19, 0.38, tip.z]),
      tip,
    ])
    const points = path.getPoints(16)
    for (let i = 0; i < 16; i++) {
      const v = points[i + 1].clone().sub(points[i])
      matrix.compose(
        points[i].clone().lerp(points[i + 1], 0.5),
        new T.Quaternion().setFromUnitVectors(up, v.clone().normalize()),
        new T.Vector3(0.042, v.length(), 0.042),
      )
      hose.setMatrixAt(i, matrix)
    }
    hose.instanceMatrix.needsUpdate = true
  }
  site.staff = [
    [0.57, -0.8, Math.PI],
    [3.08, -0.92, 0],
    [-4.1, 1.74, 0.72],
  ]
  for (const [u, d] of site.staff) site.obstacles.push([u, d, 0.24, 0.24])
  site.connect(null)
  site.show = (x, z, elevation) => {
    const r2 = (x - site.x) ** 2 + (z - site.z) ** 2
    root.visible = r2 < 260 ** 2
    close.visible = r2 < (compact ? 65 : 99) ** 2
    detail.visible = r2 < (compact ? 24 : 39) ** 2
    night.value = 1 - T.MathUtils.smoothstep(elevation, -5, 13)
    body.emissive.setRGB(0.047 * night.value, 0.06 * night.value, 0.073 * night.value)
  }
  return site
}
