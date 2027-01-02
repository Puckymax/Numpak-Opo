import * as T from 'three'
import { minimarket } from './minimarket.mjs'
import { goods, sections } from './groceries.mjs'

// Local +x to the right, -z towards the back wall. Group repeated fixtures
// by range, not by shelf. Labels share one canvas atlas with separate ranges for signs and price tags.
export function buildMarket(scene, mainAt, { texture, lamp, furniture, compact }) {
  const m = minimarket(mainAt)
  const root = new T.Group(),
    near = new T.Group(),
    fine = new T.Group()
  root.add(near)
  near.add(fine)
  scene.add(root)
  root.position.set(m.x, 0, m.z)
  root.rotation.y = m.yaw
  root.name = 'Laras Mart'
  const solid = (u, d, w, l, h, base = 0) =>
    furniture.rectangle(...m.at(u, d), m.a, m.b, w / 2, l / 2, h, base)
  const light = (u, y, d, kind = 'market') => {
    const [x, z] = m.at(u, d)
    lamp([x, y, z], kind)
  }
  const teal = 0x007765,
    navy = 0x10353e,
    orange = 0xff592c,
    honey = 0xffbc15,
    ivory = 0xfff5de,
    metal = 0x879c9e,
    white = 0xf5fcff,
    ink = 0x162634
  const palette = [0xc68635, 0x9c523a, 0x50b6da, 0xef9924, 0xffdd9c, 0xae3444, 0xd03520, 0x522e1b, 0x2db58e]
  const batches = new Map(),
    cube = new T.BoxGeometry(),
    matrix = new T.Matrix4(),
    color = new T.Color()
  const frame = new T.MeshLambertMaterial()
  const lit = frame.clone()
  // Approximate the nine ceiling strips with a periodic light field in
  // store coordinates. World-space normals keep the lighting stable on orbit.
  lit.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 storePos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      storePos=(instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 storePos;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 pitch=vec2(3.75,3.11);
      vec2 delta=abs(mod(storePos.xz+vec2(0.,1.45)+.5*pitch,pitch)-.5*pitch);
      delta.x=max(0.,delta.x-1.);
      float pool=1./(1.+dot(delta,delta)*.76);
      float up=(transpose(mat3(viewMatrix))*normal).y;
      float bounce=(.31+.32*pool)*(.91+.21*up);
      outgoingLight+=diffuseColor.rgb*vec3(.93,.99,1.)*bounce;
      #include <opaque_fragment>`,
      )
  }
  const glass = new T.MeshBasicMaterial({ transparent: true, opacity: 0.14, depthWrite: false })
  const led = new T.MeshBasicMaterial({ toneMapped: false })
  const box = (x, y, d, w, h, l, c, group = near, material = lit) => {
    if (!batches.has(group)) batches.set(group, new Map())
    const map = batches.get(group)
    if (!map.has(material)) map.set(material, [])
    map.get(material).push([x, y + h / 2, -d, w, h, l, c])
  }
  const shell = (...args) => box(...args, root, frame)
  const strip = (...args) => box(...args, near, led)
  const trim = (...args) => box(...args, fine)
  const atlasRects = {},
    coords = [],
    uv = [],
    detailCoords = [],
    detailUV = []
  const atlas = texture(2048, 1024, (c) => {
    const panel = (id, x, y, w, h, bg, text, fg, size, italic = false) => {
      c.fillStyle = bg
      c.fillRect(x, y, w, h)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = fg
      c.font = (italic ? 'italic ' : '') + '900 ' + size + 'px sans-serif'
      c.fillText(text, x + w / 2, y + h * 0.535, w * 0.93)
      atlasRects[id] = [x + 1, y + 1, w - 2, h - 2]
    }
    panel('logo', 0, 0, 1100, 256, '#006852', 'Laras Mart', '#fffced', 208, true)
    c.fillStyle = '#ffce35'
    c.beginPath()
    c.ellipse(662, 34, 51, 18, -0.32, 0, Math.PI * 2)
    c.fill()
    panel('hours', 1312, 0, 736, 128, '#0b413f', 'BUKA  24  JAM', '#ffcf39', 75)
    panel('place', 1312, 128, 736, 128, '#0b413f', 'SLAMET RIYADI  •  SOLO', '#ffffff', 54)
    for (const [i, name] of [...sections, 'Kasir'].entries())
      panel(
        'aisle' + i,
        i * 512,
        256,
        512,
        104,
        i === 3 ? '#ec4e20' : '#006852',
        name.toUpperCase(),
        '#ffffff',
        60,
      )
    for (const [i, item] of goods.entries()) {
      const x = (i % 5) * 400,
        y = 368 + Math.floor(i / 5) * 276
      panel('label' + i, x, y, 400, 184, '#' + palette[i].toString(16), item.name, '#fffdef', 60, true)
      c.fillStyle = '#ffdb53'
      c.fillRect(x + 8, y + 9, 384, 10)
      c.fillRect(x + 8, y + 159, 384, 10)
      panel(
        'price' + i,
        x,
        y + 184,
        400,
        80,
        '#fff0a9',
        'Rp' + item.price.toLocaleString('id-ID'),
        '#231b19',
        56,
      )
    }
    panel('promo', 1600, 644, 400, 272, '#ef4b24', 'HEMAT', '#fff1c5', 86, true)
    c.font = 'bold 48px sans-serif'
    c.fillText('BELANJA', 1800, 704)
    c.fillText('SETIAP HARI', 1800, 858)
    panel('door', 0, 928, 640, 96, '#00594f', '◀    OTOMATIS    ▶', '#ffffff', 57)
    // Kawung rosettes echo the batik storefronts along the corridor.
    c.save()
    c.translate(1104, 4)
    c.scale(0.51, 0.51)
    panel('kawung', 0, 0, 400, 268, '#006852', '', '#fff', 40)
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 6; col++) {
        c.fillStyle = (col + row) % 2 ? '#ffc951' : '#f6efce'
        for (let i = 0; i < 4; i++) {
          const a = ((i + 0.5) * Math.PI) / 2
          c.beginPath()
          c.ellipse(
            33 + col * 66 + Math.cos(a) * 17,
            33 + row * 66 + Math.sin(a) * 17,
            14,
            7,
            a,
            0,
            Math.PI * 2,
          )
          c.fill()
        }
      }
    c.restore()
    atlasRects.kawung = [1105, 5, 202, 134]
    panel('greet', 640, 928, 1408, 96, '#073b35', 'SUGENG RAWUH   •   SELAMAT DATANG', '#ffdc70', 55)
  })
  atlas.anisotropy = 4
  // Positive facing angle rotates the front of a label towards the right.
  function sign(id, x, y, d, w, h, angle = 0) {
    const [u, v, a, b] = atlasRects[id]
    const detail = id.startsWith('label') || id.startsWith('price')
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      ;(detail ? detailCoords : coords).push(
        x + (i - 0.5) * w * Math.cos(angle),
        y + j * h,
        -d - (i - 0.5) * w * Math.sin(angle),
      )
      ;(detail ? detailUV : uv).push((u + i * a) / 2048, 1 - (v + (1 - j) * b) / 1024)
    }
  }
  shell(0, 0, 9.4, 11.2, 4, 0.2, ivory)
  solid(0, 9.4, 11.2, 0.2, 4)
  shell(0, 3.54, 3.8, 11.5, 0.34, 11.65, ivory)
  solid(0, 3.8, 11.5, 11.65, 4, 3.54)
  shell(0, 3.86, 4.65, 11.25, 0.46, 9.64, 0xc8c7bf)
  shell(0, 2.84, 0, 11.2, 0.78, 0.21, teal)
  solid(0, 0, 11.2, 0.21, 3.62, 2.84)
  shell(0, 3.28, -1.88, 11.58, 1.19, 0.32, teal)
  solid(0, -1.88, 11.58, 0.32, 4.47, 3.28)
  for (const [y, c] of [
    [3.15, orange],
    [3.28, honey],
    [4.47, honey],
  ])
    shell(0, y, -1.9, 11.59, 0.13, 0.36, c)
  sign('logo', -0.12, 3.32, -2.05, 5.22, 1.1)
  sign('kawung', -4.03, 3.47, -2.052, 1.16, 0.81)
  sign('kawung', -5.19, 3.47, -2.052, 1.16, 0.81)
  sign('hours', 4, 3.89, -2.05, 2.18, 0.42)
  sign('place', 4, 3.48, -2.05, 2.18, 0.38)
  sign('greet', 0, 2.91, -0.121, 5.08, 0.37)
  // Canopy and paired sliding panes on separate tracks.
  const leaves = []
  strip(0, 3.155, -2.086, 11.52, 0.092, 0.012, orange)
  strip(0, 3.281, -2.086, 11.52, 0.115, 0.012, honey)
  for (const s of [-1, 1]) {
    const x = 5.51 * s
    shell(x, 0, 4.68, 0.2, 3.58, 9.48, ivory)
    solid(x, 4.68, 0.2, 9.48, 3.6)
    box(x - 0.12 * s, 0.04, 4.7, 0.056, 0.16, 9.3, navy)
    box(x - 0.12 * s, 2.58, 4.7, 0.056, 0.29, 9.3, teal)
    box(x - 0.12 * s, 2.48, 4.7, 0.057, 0.085, 9.3, honey)
    shell(x, 0.02, -0.54, 0.37, 3.5, 1.2, ivory)
    solid(x, -0.54, 0.37, 1.2, 3.52)
    shell(x, 0, -0.57, 0.42, 0.86, 1.26, navy)
    shell(3.4 * s, 0, 0, 4.16, 0.34, 0.21, navy)
    solid(3.4 * s, 0, 4.16, 0.21, 2.9)
    box(3.4 * s, 0.34, 0, 4.12, 2.49, 0.025, 0x7ac7dc, near, glass)
    for (const u of [1.34, 2.7, 4.08, 5.35]) box(u * s, 0.32, 0, 0.068, 2.58, 0.14, metal)
    for (const [y, h, c] of [
      [0.33, 0.05, metal],
      [1.07, 0.11, teal],
      [1.19, 0.035, honey],
      [2.78, 0.09, metal],
    ])
      box(3.4 * s, y, 0, 4.16, h, 0.12, c)
    sign('promo', 4.71 * s, 1.39, -0.087, 0.94, 1.03)
    box(3.4 * s, 3.47, -1.25, 2.15, 0.06, 0.23, white, near, led)
    light(3.4 * s, 3.37, -1.25)
    const leaf = new T.Group()
    near.add(leaf)
    leaves.push([s, leaf])
    box(0, 0.04, -0.14, 1.31, 2.76, 0.025, 0x7fd2e1, leaf, glass)
    for (const u of [-0.64, 0.64]) box(u, 0.05, -0.14, 0.045, 2.78, 0.065, metal, leaf)
    for (const [y, h, c] of [
      [0.05, 0.12, metal],
      [1.07, 0.11, teal],
      [1.19, 0.035, honey],
      [2.73, 0.11, metal],
    ])
      box(0, y, -0.14, 1.32, h, 0.052, c, leaf)
    box(-s * 0.55, 0.91, -0.19, 0.039, 0.6, 0.042, ivory, leaf)
  }
  box(0, 2.73, -0.14, 2.92, 0.17, 0.22, navy)
  box(0, 2.73, -0.28, 0.32, 0.105, 0.13, ink)
  strip(0, 2.76, -0.354, 0.1, 0.02, 0.02, 0xaaffbb)
  sign('door', 0, 2.46, -0.271, 1.96, 0.27)
  box(0, 2.45, -0.245, 2, 0.29, 0.04, navy)
  // Tile grid, shadows along the skirting and rubber doormat.
  box(0, 0.011, 3.95, 11.1, 0.012, 11.05, metal)
  for (let i = -9; i < 9; i++)
    for (let j = -3; j < 16; j++) {
      const u = (i + 0.5) * 0.6,
        d = (j + 0.5) * 0.6
      const edge = Math.abs(u) > 4.85 || d > 8 || (Math.abs(Math.abs(u) - 1.58) < 0.75 && d > 3 && d < 7)
      box(
        u,
        0.024,
        d,
        0.594,
        0.009,
        0.594,
        j < 0 ? 0xa79d91 : edge ? 0xb8bfba : (i + j) % 2 ? 0xeae5da : 0xe1e2d7,
      )
    }
  box(0, 0.034, -0.64, 2.68, 0.009, 1.1, navy)
  for (let i = -12; i <= 12; i++) trim(i * 0.1, 0.044, -0.64, 0.015, 0.003, 1.03, teal)
  for (const u of [-3.75, 0, 3.75])
    for (const d of [1.45, 4.55, 7.68]) {
      box(u, 3.45, d, 2.52, 0.085, 0.4, metal)
      strip(u, 3.439, d, 2.43, 0.018, 0.34, white)
      light(u, 3.36, d)
    }
  // Cove ceiling and ceramic wall lining, split AC, side displays.
  box(0, 3.519, 4.65, 10.81, 0.019, 9.29, 0xe5e4df)
  for (let j = 0; j < 8; j++) trim(0, 3.512, j * 1.2, 10.8, 0.006, 0.018, metal)
  for (let j = -4; j <= 4; j++) trim(j * 1.2, 3.512, 4.65, 0.018, 0.006, 9.26, metal)
  for (const s of [-1, 1]) {
    const angle = (-s * Math.PI) / 2
    box(s * 5.4, 0.03, 4.66, 0.017, 3.49, 9.25, 0xe7dfcc)
    box(s * 5.25, 2.99, 4.55, 0.275, 0.37, 1.36, white)
    trim(s * 5.106, 3.015, 4.55, 0.022, 0.074, 1.18, navy)
    trim(s * 5.09, 3.19, 4.01, 0.021, 0.03, 0.07, 0x4ae9ce)
    sign('kawung', s * 5.35, 1.26, 2.32, 1.52, 0.94, angle)
    box(s * 5.275, 0.04, 5.75, 0.24, 1.9, 4.36, navy)
    solid(s * 5.2, 5.75, 0.42, 4.36, 2.1)
    box(s * 5.17, 1.93, 5.75, 0.34, 0.22, 4.36, teal)
    sign('aisle' + (s === 1 ? 2 : 1), s * 4.988, 1.94, 5.75, 1.23, 0.205, angle)
    for (let i = 0; i < 5; i++) {
      const y = 0.19 + i * 0.34
      box(s * 5.18, y, 5.75, 0.39, 0.056, 4.36, ivory)
      for (let j = 0; j < 21; j++) {
        const id = (s === 1 ? 6 : 3) + ((i + Math.floor(j / 4)) % 3)
        const d = 3.7 + j * 0.205
        trim(s * 5.092, y + 0.056, d, 0.14, 0.26, 0.19, palette[id])
        sign('label' + id, s * 5.018, y + 0.09, d, 0.188, 0.177, angle)
        if (j % 4 === 2) sign('price' + id, s * 4.977, y - 0.01, d, 0.27, 0.075, angle)
      }
    }
    // Terracotta planters outside the window displays.
    const x = 4.82 * s
    solid(x, -0.89, 0.68, 0.66, 1.36)
    box(x, 0.04, -0.89, 0.59, 0.49, 0.59, 0x895342)
    box(x, 0.46, -0.89, 0.66, 0.11, 0.66, 0xba7557)
    trim(x, 0.56, -0.89, 0.57, 0.032, 0.57, 0x442820)
  }
  // A folded leaf with a central rib. Stagger tips and lean in two crowns.
  const blade = new T.BufferGeometry()
  blade.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, 0, -0.074, 0.4, 0.105, 0, 0.42, 0.077, 0.074, 0.4, 0.105, -0.056, 0.73, 0.275, 0, 0.76, 0.251,
        0.056, 0.73, 0.275, 0, 0.91, 0.46,
      ],
      3,
    ),
  )
  blade.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 4, 2, 5, 2, 3, 5, 5, 3, 6, 4, 5, 7, 5, 6, 7])
  blade.computeVertexNormals()
  const leafMaterial = frame.clone()
  leafMaterial.side = T.DoubleSide
  const plants = new T.InstancedMesh(blade, leafMaterial, 48)
  for (let i = 0; i < 48; i++) {
    const rise = (i % 8) / 8
    matrix.makeRotationY(i * 2.4).scale(new T.Vector3(1, 0.52 + 0.67 * rise, 1 - 0.68 * rise))
    matrix.setPosition(i < 24 ? -4.82 : 4.82, 0.57, 0.89)
    plants.setMatrixAt(i, matrix)
    plants.setColorAt(i, color.set([0x438744, 0x71983e, 0x316f47][i % 3]))
  }
  fine.add(plants)
  const bottles = new T.InstancedMesh(
    new T.LatheGeometry(
      [
        [0.052, 0],
        [0.052, 0.2],
        [0.028, 0.246],
        [0.028, 0.29],
      ].map(([r, y]) => new T.Vector2(r, y)),
      8,
    ),
    lit,
    315,
  )
  bottles.count = 0
  fine.add(bottles)
  // Cooler bank. Glass fronts, aluminium pulls, condenser grilles, LED edging.
  box(0, 0.034, 8.95, 9.6, 2.61, 0.58, navy)
  solid(0, 8.77, 9.62, 1.04, 2.66)
  for (let j = -4; j <= 4; j++) {
    const x = j * 1.05
    box(x, 0.29, 8.59, 1.02, 2.02, 0.15, 0x8cccd7)
    box(x, 0.26, 8.24, 0.99, 2.02, 0.018, 0x71defb, fine, glass)
    box(x - 0.51, 0.23, 8.24, 0.046, 2.09, 0.046, ink)
    strip(x + 0.48, 0.32, 8.28, 0.023, 1.91, 0.02, 0xe3ffff)
    trim(x - 0.402, 0.87, 8.2, 0.038, 0.71, 0.04, metal)
    for (let i = 0; i < 4; i++) trim(x, 0.085 + i * 0.043, 8.32, 0.96, 0.018, 0.12, ink)
    for (let i = 0; i < 5; i++) {
      const y = 0.32 + i * 0.385
      box(x, y, 8.45, 1, 0.032, 0.32, ivory)
      for (let k = -3; k <= 3; k++) {
        const u = x + k * 0.133,
          id = (i + Math.abs(j)) % 3
        bottles.setMatrixAt(bottles.count, matrix.makeTranslation(u, y + 0.032, -8.405))
        bottles.setColorAt(bottles.count++, color.set(palette[id]))
        trim(u, y + 0.321, 8.405, 0.067, 0.03, 0.07, id === 0 ? orange : teal)
        sign('label' + id, u, y + 0.09, 8.351, 0.092, 0.11)
      }
    }
  }
  for (const x of [-3.12, 0, 3.12]) sign('aisle0', x, 2.29, 8.21, 3.05, 0.48)
  // Double-sided gondolas with shelf talkers and individually wrapped stock.
  for (const s of [-1, 1]) {
    const x = s * 1.58,
      section = s === -1 ? 1 : 2
    solid(x, 4.95, 0.95, 3.94, 1.93)
    box(x, 0.04, 4.95, 0.92, 0.16, 3.43, navy)
    box(x, 0.16, 4.95, 0.09, 1.58, 3.4, ivory)
    box(x, 1.67, 4.95, 0.93, 0.26, 3.44, teal)
    sign('aisle' + section, x, 1.68, 3.219, 0.93, 0.24)
    for (const side of [-1, 1]) {
      const angle = (side * Math.PI) / 2
      sign('aisle' + section, x + side * 0.472, 1.68, 4.95, 1.76, 0.24, angle)
      for (let i = 0; i < 5; i++) {
        const y = 0.18 + i * 0.3
        box(x + 0.26 * side, y, 4.95, 0.43, 0.038, 3.4, white)
        box(x + 0.474 * side, y, 4.95, 0.025, 0.06, 3.4, orange)
        for (let j = 0; j < 18; j++) {
          const id = section * 3 + ((Math.floor(j / 6) + i) % 3)
          const d = 3.356 + j * 0.187,
            h = 0.19 + 0.022 * ((id + (j % 2)) % 3)
          trim(x + 0.264 * side, y + 0.038, d, 0.34, h, 0.171, palette[id])
          sign('label' + id, x + 0.437 * side, y + 0.066, d, 0.166, h * 0.66, angle)
          if (j % 3 === 1) sign('price' + id, x + 0.49 * side, y - 0.008, d, 0.24, 0.068, angle)
        }
      }
    }
    for (const d of [3.21, 6.69]) {
      box(x, 0.17, d, 0.92, 1.49, 0.07, white)
      const front = d < 4
      for (let i = 0; i < 4; i++) {
        const y = 0.235 + i * 0.358
        box(x, y, d + (front ? -0.104 : 0.104), 0.91, 0.04, 0.22, teal)
        for (let j = -2; j <= 2; j++) {
          const id = section * 3 + ((i + 2 + j) % 3)
          trim(x + j * 0.174, y + 0.04, d + (front ? -0.13 : 0.13), 0.16, 0.251, 0.145, palette[id])
          sign(
            'label' + id,
            x + j * 0.174,
            y + 0.088,
            d + (front ? -0.205 : 0.205),
            0.157,
            0.129,
            front ? 0 : Math.PI,
          )
        }
      }
    }
  }
  // Cash desk, customer display, receipt roll, barcode scanner and conveyor.
  box(3.43, 0.04, 1.54, 3.25, 0.88, 0.78, teal)
  solid(3.43, 1.54, 3.28, 0.84, 1.02)
  box(3.43, 0.92, 1.54, 3.32, 0.083, 0.87, ivory)
  box(3.43, 0.69, 1.938, 3.25, 0.085, 0.025, honey)
  box(3.71, 1.01, 1.54, 1.78, 0.019, 0.54, ink)
  box(2.63, 1.01, 1.57, 0.14, 0.36, 0.15, ink)
  box(2.63, 1.23, 1.57, 0.62, 0.38, 0.076, ink)
  strip(2.63, 1.263, 1.613, 0.55, 0.32, 0.018, 0x19473d)
  for (let i = 0; i < 4; i++) strip(2.54, 1.32 + i * 0.05, 1.625, 0.27, 0.015, 0.01, 0x68ffa2)
  box(2.09, 1.01, 1.63, 0.27, 0.17, 0.32, metal)
  trim(2.09, 1.18, 1.63, 0.18, 0.08, 0.01, white)
  box(3.28, 1.01, 1.42, 0.22, 0.18, 0.19, ink)
  strip(3.28, 1.09, 1.52, 0.13, 0.026, 0.02, orange)
  for (const s of [-1, 1]) box(3.1 + s * 0.64, 2.69, 1.6, 0.018, 0.83, 0.018, ink)
  box(3.1, 2.22, 1.6, 1.72, 0.48, 0.1, orange)
  solid(3.1, 1.6, 1.72, 0.11, 2.7, 2.22)
  for (const s of [-1, 1]) sign('aisle3', 3.1, 2.23, 1.6 + s * 0.055, 1.7, 0.46, s === 1 ? Math.PI : 0)
  // Stacked handled shopping baskets inside the entrance.
  for (let i = 0; i < 9; i++) {
    box(-2.01, 0.06 + i * 0.088, 0.84, 0.66, 0.102, 0.54, i % 2 ? teal : orange)
    trim(-2.01, 0.14 + i * 0.088, 0.84, 0.7, 0.024, 0.58, navy)
  }
  solid(-2.01, 0.84, 0.7, 0.58, 0.96)
  for (const [group, map] of batches)
    for (const [mat, instances] of map) {
      const mesh = new T.InstancedMesh(cube, mat, instances.length)
      instances.forEach(([x, y, z, w, h, l, c], i) => {
        mesh.setMatrixAt(i, matrix.makeScale(w, h, l).setPosition(x, y, z))
        mesh.setColorAt(i, color.set(c))
      })
      mesh.castShadow = mat === frame
      mesh.receiveShadow = mat === frame || mat === lit
      group.add(mesh)
    }
  const printed = new T.MeshBasicMaterial({ map: atlas })
  for (const [layer, points, mapping] of [
    [near, coords, uv],
    [fine, detailCoords, detailUV],
  ]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(mapping, 2))
    layer.add(new T.Mesh(g, printed))
  }
  m.show = (X, Z) => {
    const r2 = (X - m.x) ** 2 + (Z - m.z) ** 2
    root.visible = r2 < 210 ** 2
    near.visible = r2 < (compact ? 42 : 68) ** 2
    fine.visible = r2 < (compact ? 16 : 25) ** 2
    if (near.visible) for (const [s, leaf] of leaves) leaf.position.x = s * (0.66 + 1.33 * m.opening)
  }
  return m
}
