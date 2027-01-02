import { gatot, teuku } from './corridor.mjs'
import { corner, incoming } from './junction.mjs'
import { buildStation } from './spbu-view'
import { buildMarket } from './market-view'
import { buildWarung } from './warung-view'
import { stalls as menus, paintMenus, cart } from './angkringan.mjs'
import { southernRail } from './batara-south'
import batara from './batara-data.json'
import { wonogiri } from './wonogiri'
import { wonogiriStrips } from './wonogiri-layout.mjs'
import { sukoharjo } from './sukoharjo'
import { southStrips } from './sukoharjo-layout.mjs'
import { kartasura } from './kartasura'
import { heritage } from './heritage'
import { clockArc } from './pasar-layout.mjs'
import { pasarGede } from './pasar-gede'
import { keraton } from './keraton'
import { palaceArea } from './map.mjs'
import { manahan } from './manahan'
import { balapan } from './balapan'
import { soloKota } from './solo-kota'
import { purwosari } from './purwosari'
import { flutter } from './atmosphere'
import { grove } from './trembesi.mjs'
import { avenue } from './avenue'
import { busStops } from './bus-sim.mjs'
import { neighbourhoodIndex, museumCourtyard, shelterParking } from './space.mjs'
import { routes, atPlatform } from './transit-sim.mjs'
import { shopfronts, sideWalls } from './shopfronts'
import { pavement } from './pavement'
import { cityWalk } from './citywalk'
import { signals } from './signals'
import { corridor, frontage } from './corridor'
import * as T from 'three'
export const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  clamp = T.MathUtils.clamp,
  V = T.Vector3
let seed = 1991
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const pick = (a) => a[Math.floor(rnd() * a.length)]
export function texture(w, h, fn, repeat = false) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 1
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function edges(p, cb) {
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [u, v] = p[i],
      l = Math.hypot(u - x, v - z)
    if (l) cb(x, z, (u - x) / l, (v - z) / l, l)
  }
}
export const along = (x, z, a, b, d, s) => [x + a * d - b * s, z + b * d + a * s]
export function nearest(x, z, list) {
  let best, bestD, bestU, bestV, squared = Infinity
  for (const r of list) {
    const d = clamp((x - r.x) * r.a + (z - r.z) * r.b, 0, r.l)
    const u = r.x + r.a * d, v = r.z + r.b * d
    const distance = (x - u) ** 2 + (z - v) ** 2
    if (distance < squared) {
      squared = distance
      best = r
      bestD = d
      bestU = u
      bestV = v
    }
  }
  return best ? { ...best, dist: Math.sqrt(squared), u: bestU, v: bestV, d: bestD } : { dist: Infinity }
}
function facade(style) {
  return texture(
    512,
    512,
    (c) => {
      let wall = pick(['#ebddc9', '#e7e4d9', '#f2efdf', '#e9b885', '#d2dfde', '#9bb8bb']),
        glass = style % 3 === 0
      const rect = (col, ...p) => {
        c.fillStyle = col
        c.fillRect(...p)
      }
      rect(wall, 0, 0, 512, 512)
      for (let i = 0; i < 2; i++) {
        const a = i * 256,
          w = glass ? 252 : 172,
          m = a + (256 - w) / 2,
          y = glass ? 2 : 94,
          h = glass ? 486 : 284
        rect('#0003', m - 4, y - 3, w + 8, h + 18)
        rect('#414444', m, y, w, h)
        let g = c.createLinearGradient(0, y, 0, y + h)
        g.addColorStop(0, '#21323d')
        g.addColorStop(0.53, pick(['#627583', '#76858b', '#45545b']))
        g.addColorStop(1, '#23313b')
        rect(g, m + 8, y + 8, w - 16, h - 16)
        if (!glass && rnd() < 0.42) rect('#efe6cf82', m + 9, y + 9, w * 0.35, h - 18)
        // Reflected sky, recessed edges and partly closed blinds.
        const shade = c.createLinearGradient(m, y, m + w, y + h)
        shade.addColorStop(0, '#0005')
        shade.addColorStop(0.33, '#e0faff26')
        shade.addColorStop(0.41, '#fff1')
        shade.addColorStop(0.42, '#fff0')
        shade.addColorStop(1, '#1f202066')
        rect(shade, m + 7, y + 7, w - 14, h - 14)
        if ((style + i) % 3 === 1)
          for (let k = 0; k < 8; k++) rect('#e7d7ac88', m + 9, y + 10 + k * 12, w - 18, 8)
        rect('#26343c', m + w / 2 - 4, y, 8, h)
        rect('#1d272e', m, y + 66, w, 7)
        rect('#1114', m, y, w, 25)
      }
      rect('#0003', 0, 0, 512, 30)
      rect('#0003', 0, 475, 512, 37)
      rect('#ffffff80', 0, 475, 512, 7)
      for (let j = 0; j < 17000; j++)
        rect(rnd() < 0.5 ? '#fff1' : '#0001', rnd() * 512, rnd() * 512, 1, 2)
    },
    true,
  )
}
// Static city geometry is batched by material and culled in local blocks.
export function makeCity(scene, data, asphalt, shops, foliage, interiors, network, compact = false) {
  const fixtures = []
  const lamp = ([x, y, z], kind) => fixtures.push({ x, y, z, kind })
  const mats = {},
    cells = new Map(),
    roads = [],
    main = [],
    major = [],
    colliders = []
  function mat(key, map = null, opts = {}) {
    const Material =
      opts.roughnessMap || opts.roughness != null ? T.MeshStandardMaterial : T.MeshLambertMaterial
    mats[key] = new Material({ map, side: T.DoubleSide, vertexColors: true, ...opts })
    return key
  }
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping
  asphalt.anisotropy = 5
  mat('asphalt', asphalt)
  pavement(mat, texture, asphalt)
  mat('flat')
  mat('flag')
  shops.anisotropy = 6
  mat('shops', shops)
  mat('trees', foliage, { alphaTest: 0.5 })
  mat(
    'pavers',
    texture(
      512,
      512,
      (c) => {
        c.fillStyle = '#625f58'
        c.fillRect(0, 0, 512, 512)
        for (let j = 0; j < 16; j++)
          for (let i = -1; i < 8; i++) {
            const v = 117 + rnd() * 52
            c.fillStyle = 'rgb(' + v + ',' + (v - 6) + ',' + (v - 14) + ')'
            c.fillRect(i * 64 + (j % 2) * 32, j * 32, 62, 30)
          }
      },
      true,
    ),
  )
  mat(
    'roof',
    texture(
      256,
      256,
      (c) => {
        for (let j = 0; j < 10; j++)
          for (let i = 0; i < 8; i++) {
            const g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0)
            g.addColorStop(0, '#787878')
            g.addColorStop(0.35, '#ffffff')
            g.addColorStop(1, '#a9a9a9')
            c.fillStyle = g
            c.fillRect(i * 32, j * 25.6, 32, 25.6)
            c.fillStyle = '#0006'
            c.fillRect(i * 32, j * 25.6, 32, 2)
          }
      },
      true,
    ),
  )
  mat(
    'paint',
    texture(512, 64, (c) => {
      c.fillStyle = '#eeeae1'
      c.fillRect(0, 0, 512, 64)
      for (let i = 0; i < 4100; i++) {
        c.fillStyle = 'rgba(40,39,35,' + rnd() * 0.78 + ')'
        c.fillRect(rnd() * 512, rnd() * 64, rnd() * 5, 1 + rnd() * 4)
      }
      for (let i = 1; i <= 240; i++) {
        c.fillStyle = '#48464495'
        const y = (i * 71) % 64
        c.fillRect((i * 199) % 512, y, 1 + 5 * Math.sin(i) ** 2, y < 6 || y > 58 ? 6 : 1.7)
      }
    }),
  )

  for (let i = 0; i < 6; i++) mat('b' + i, facade(i))
  const col = new T.Color()
  function tri(m, c, p, q, r, uv = [0, 0, 1, 0, 1, 1]) {
    // Group small fittings separately. No extra shadow pass for fine trim.
    const span = m === 'fine' ? 32 : 130
    const key = Math.floor(p[0] / span) + ',' + Math.floor(p[2] / span) + ',' + span
    let cell = cells.get(key)
    if (!cell) {
      cell = {}
      cells.set(key, cell)
    }
    let g = (cell[m] ??= { pos: [], uv: [], color: [] })
    g.pos.push(...p, ...q, ...r)
    g.uv.push(...uv)
    col.set(c)
    for (let j = 0; j < 3; j++) g.color.push(col.r, col.g, col.b)
  }
  function quad(m, c, p, q, r, s, w = 1, h = 1) {
    tri(m, c, p, q, r, [0, 0, w, 0, w, h])
    tri(m, c, r, s, p, [w, h, 0, h, 0, 0])
  }
  function strip(x, z, a, b, d, s, l, w, y, c, m = 'flat') {
    const pt = (f, t) => {
      let [u, v] = along(x, z, a, b, d + f * l, s + t * w)
      return [u, y, v]
    }
    if (m === 'avenueRoad') {
      // Each OSM edge used to restart the wear pattern at zero.
      const axis = Math.abs(a) > Math.abs(b) ? a : b
      const start = ((axis === a ? x : z) + d * axis) / 32,
        end = start + (l * axis) / 32
      tri(m, c, pt(0, 0.5), pt(1, 0.5), pt(1, -0.5), [start, 0, end, 0, end, 1])
      tri(m, c, pt(1, -0.5), pt(0, -0.5), pt(0, 0.5), [end, 1, start, 1, start, 0])
      return
    }
    quad(
      m,
      c,
      pt(0, 0.5),
      pt(1, 0.5),
      pt(1, -0.5),
      pt(0, -0.5),
      m === 'staBallast' ? l / 2 : m === 'walk' ? l / 12 : m === 'asphalt' ? l / 9 : m === 'courtStone' ? l / 5 : m === 'pavers' ? l / 3 : m === 'palaceField' ? l / 32 : 1,
      m === 'asphalt' ? w / 9 : m === 'courtStone' ? w / 5 : m === 'pavers' ? w / 3 : m === 'palaceField' ? w / 32 : 1,
    )
  }
  function wall(x, z, u, v, y, h, c, m = 'flat', w = 1, n = 1) {
    quad(m, c, [x, y, z], [u, y, v], [u, y + h, v], [x, y + h, z], w, n)
  }
  function bar(p, q, r, c, material = 'flat') {
    const a = new V(...p),
      b = new V(...q),
      dir = b.clone().sub(a).normalize(),
      u = new V(Math.abs(dir.y) > 0.9 ? 1 : 0, Math.abs(dir.y) > 0.9 ? 0 : 1, 0)
        .cross(dir)
        .normalize()
        .multiplyScalar(r),
      v = dir.clone().cross(u)
    const point = (base, i) =>
      base
        .clone()
        .addScaledVector(u, cos((i * PI) / 2))
        .addScaledVector(v, sin((i * PI) / 2))
        .toArray()
    for (let i = 0; i < 4; i++)
      quad(material, c, point(a, i), point(a, i + 1), point(b, i + 1), point(b, i))
  }
  const furniture = neighbourhoodIndex()
  const roadsideTrees = []
  let placePalace = false
  function tree(x, z, h, maxWidth = Infinity, roadside = false) {
    // Intersect two different elevations at the centre of the trunk.
    const rot = rnd() * PI,
      wide = Math.min(maxWidth, h * ((roadside ? 0.636 : 0.54) + rnd() * 0.23))
    if (!placePalace && (palaceArea(x, z) || (x > 985 && x < 1060 && z > 335 && z < 425))) return
    if (x > 222 && x < 270 && z > -111 && z < -78) return
    furniture.circle(x, z, Math.min(0.39, h * 0.027), h)
    if (roadside) {
      roadsideTrees.push({ x, z, h, wide, rot })
      // Broad lower branches start above the walkable trunk. The crown
      // envelope is narrower than the outermost moving leaf tips.
      furniture.rectangle(x, z, 1, 0, wide * 0.31, wide * 0.31, h, Math.max(3.55, h * 0.275))
      // Low grass and fallen leaves use existing city batches, no extra draws.
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4 + rot,
          d = 0.32 + 0.15 * sin(x + i * 43)
        const u = x + cos(a) * d,
          v = z + sin(a) * d
        tri(
          'flat',
          [0x54682c, 0x83943b, 0x425f36][i % 3],
          [u, 0.012, v],
          [u - 0.063 * sin(a), 0.013, v + 0.063 * cos(a)],
          [u + 0.13 * cos(a), 0.16 + 0.095 * cos(i * x), v + 0.13 * sin(a)],
        )
        const l = 0.56 + 0.54 * (1 + sin(z + 23 * i))
        const j = x + cos(a) * l,
          k = z + sin(a) * l
        const point = (f, b, y) => [j + cos(a) * f - sin(a) * b, y, k + sin(a) * f + cos(a) * b]
        quad(
          'flat',
          [0x996334, 0xb2863b, 0x79602a][i % 3],
          point(-0.07, 0, 0.014),
          point(0, 0.032, 0.018),
          point(0.062, 0, 0.026),
          point(0, -0.032, 0.013),
        )
      }
      shadeTree(x, z, wide, rot)
      return
    }
    for (let i = 0; i < 2; i++) {
      const theta = rot + (i * PI) / 2,
        a = cos(theta),
        b = sin(theta),
        r = wide * (i ? 0.89 : 1)
      wall(
        x - a * r * 0.978,
        z - b * r * 0.978,
        x + a * r * 1.022,
        z + b * r * 1.022,
        -0.137,
        h * (i ? 0.944 : 1),
        i ? 0x9bac9f : roadside ? 0xc1d8b9 : 0xdceace,
        'trees',
      )
    }
  }
  function fill(p, y, c, material = 'flat') {
    const points = p.map(([x, z]) => new T.Vector2(x, z))
    for (const f of T.ShapeUtils.triangulateShape(points, [])) {
      const pt = (i) => [p[i][0], y, p[i][1]]
      tri(material, c, pt(f[0]), pt(f[1]), pt(f[2]))
    }
  }
  for (let x = -1320; x < 1340; x += 100)
    for (let z = -2400; z < 1160; z += 100)
      strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xdfd7ca, 'pavers')

  for (let x = -3020; x < -1320; x += 100)
    for (let z = -2400; z < 100; z += 100)
      strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xdfd7ca, 'pavers')
  for (let x = -8020; x < -3020; x += 100)
    for (let z = -2200; z < -410; z += 100)
      strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xdfd7ca, 'pavers')
  for (let x = 1380; x < 2380; x += 100)
    for (let z = -1200; z < 1160; z += 100)
      strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xdfd7ca, 'pavers')

  for (let x = -320; x <= 1580; x += 100)
    for (let z = 1200; z <= 2100; z += 100)
      strip(x, z, 1, 0, 0, 0, 100.04, 100.04, -0.033, 0xdfd7ca, 'pavers')

  for (let x = -10620; x < -7120; x += 100)
    for (let z = -3500; z < -400; z += 100)
      if (x < -8020 || z < -2200)
        strip(x,z,1,0,0,0,100.04,100.04,-.033,0xcfcdb4,'pavers')

  mat('palaceGrass')
  // A tiled ground plane, including a verge outside each clipping edge.
  // The first 350 metres already have paving under Gading.
  const groundStrips = [...southStrips, ...wonogiriStrips, ...batara.bounds]
  for (let x = -1100; x <= 13400; x += 100)
    for (let z = 500; z < 28400; z += 100) {
      if (!groundStrips.some(([l,t,r,b]) => x >= l-400 && x < r+400 && z >= t-400 && z < b+400)) continue
      const plain = z > 19600 && z < 20700 && x >= 6900 && x < 8000
      strip(x,z,1,0,0,0,100.04,100.04,plain ? -.29 : -.042,0x899b55,'palaceGrass')
    }
  for (const district of [data.sukoharjo, data.wonogiri]) {
    for (const p of district.green) fill(p,-.023,0x699948,'palaceGrass')
    for (const p of district.rivers)
      edges(p, (x,z,a,b,l) => {
        // Buffered water polygons take precedence over the centreline by the long bridge.
        const y = z>19750 && z<20550 && x>7050 && x<7850 ? -.18 : -.019
        strip(x,z,a,b,-1,0,l+2,15,y-.002,0x5e8043)
        strip(x,z,a,b,-1,0,l+2,10,y,0x4e8583)
      })
  }
  for (const p of data.kartasura.green) fill(p,-.024,0x8caa5b,'palaceGrass')
  for (const p of data.kartasura.river)
    edges(p, (x,z,a,b,l) => {
      strip(x,z,a,b,-1,0,l+2,9,-.02,0x607641)
      strip(x,z,a,b,-.7,0,l+1.4,5,-.018,0x587e7b)
    })
  for (const p of data.parks) {
    const local = palaceArea(...p[0])
    fill(p, local ? -.022 : -.015, local ? 0x829453 : 0x759749, local ? 'palaceGrass' : 'flat')
  }
  for (const [n, w, p] of data.roads)
    edges(p, (x, z, a, b, l) => {
      const seg = { n, w, x, z, a, b, l }
      roads.push(seg)
      if (w >= 7 && Math.min(z, z + b * l) < 770 && Math.max(z, z + b * l) > -880 && x >= -1100 && x + a * l >= -1100 && Math.min(x, x + a * l) < 1210) major.push(seg)
      const sr = n === 'Jl. Slamet Riyadi' && z < 1800 && x < 960 && x >= -2830
      if (sr) {
        seg.avenue = true
        main.push(seg)
      }
      const approach = n === 'Jl. Diponegoro' && Math.abs(x + a * l - 211.8) < 0.1
      const exit = n === 'Jl. Teuku Umar' && Math.abs(x - 352.7) < 0.1
      const south = n === 'Jl. Jenderal Gatot Subroto' && z < 230
      let y = 0.001 * w
      if (w >= 7) strip(x, z, a, b, -0.3, 0, l + 0.6, sr ? 28 : w + 5, -0.007, 0xeee9dd, 'pavers')
      if (sr)
        for (const side of [-1, 1]) {
          // Start each paving texture at the curb on both sides.
          strip(x, z, a, b, 0, side * 10.5, l, side * 6, 0.006, 0xfffefa, 'walk')
        }
      strip(
        x,
        z,
        a,
        b,
        -0.29,
        0,
        l + 0.58,
        w,
        y,
        sr ? 0xa1a5a9 : w >= 7 ? 0x898e94 : 0xa3a5a5,
        sr || approach || south || exit ? 'avenueRoad' : 'asphalt',
      )
      if (w >= 8 && n !== 'Bundaran Kartasura' && !clockArc(x, z, a, b, l)) {
        // Break the edge lines at the mouth. Keep the centre dash out
        // of the rail crossing and both painted pedestrian paths.
        const mouth = (u) => Math.abs(u - 211.8) < 0.1 || Math.abs(u - 352.7) < 0.1
        for (const side of [-1, 1]) {
          const from = exit ? 12 : sr && mouth(x) ? 5 : 0
          const to =
            sr && mouth(x + a * l)
              ? l - 5
              : approach
                ? l + corner.d
                : south && z < 40
                  ? 0
                  : south && z < 90
                    ? l - 8
                    : l
          if (to > from)
            strip(x, z, a, b, from, side * (w / 2 - 0.38), to - from, 0.11, 0.028, 0xe4ded0, 'paint')
        }
        const end = approach ? l - 13 : l
        if (!sr && !south)
          for (let d = exit ? 14 : 0; d < end; d += 8)
            strip(x, z, a, b, d, 0, Math.min(end - d, 3.5), 0.105, 0.029, 0xf4ebc5)
      }
    })
  main.sort((a, b) => a.x - b.x)
  const mainAt = (x, s = 0) => {
    const r = main.find((r) => r.x + r.a * r.l >= x) || main.at(-1)
    return [...along(r.x, r.z, r.a, r.b, (x - r.x) / r.a, s), r.a, r.b]
  }
  const { shadeTree, kerb } = avenue({ mat, texture, quad, strip, mainAt })
  for (const p of data.rails)
    edges(p, (x, z, a, b, l) => {
      if (x >= 1539) strip(x,z,a,b,-.03,0,l+.06,3.04,.025,0xffffff,'staBallast')
      for (let d = 0; d < l; d += 0.84) strip(x, z, a, b, d, 0, 0.16, 1.92, 0.033, 0x574d44)
      for (const s of [-0.55, 0.55]) {
        strip(x, z, a, b, 0, s, l, 0.18, 0.038, 0x2a2826)
        strip(x, z, a, b, 0, s, l, 0.08, 0.044, 0xbab8ad)
      }
    })
  // UV windows into a 4 by 4 atlas. Each bay keeps its proportions on long shop rows.
  function bay(tile, P, Q, R, S) {
    const a = (tile % 4) * 0.25 + 0.003,
      b = 0.75 - Math.floor(tile / 4) * 0.25 + 0.003,
      w = 0.244
    tri('shops', 0xffffff, P, Q, R, [a, b, a + w, b, a + w, b + w])
    tri('shops', 0xffffff, R, S, P, [a + w, b + w, a, b + w, a, b])
  }
  const details = sideWalls({ mat, texture, quad, bar })
  const dress = shopfronts({ lamp, quad, bar, mat, texture, tri })
  const facadeAt = corridor({ lamp, mat, texture, quad, bar, mainAt, tri, interiors })
  for (const [height, name, p] of data.buildings) {
    const establishment = frontage(p)
    const [cx, cz] = p[0],
      offset = cz - 0.306 * cx + 43
    const xs = p.map((k) => k[0]),
      zs = p.map((k) => k[1])
    colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
    const h = establishment?.[5] === 'batik' ? 5.83 : name === 'Museum Radya Pustaka' ? 5.12 : height,
      near = Math.abs(offset) < 65
    const winding = T.ShapeUtils.area(p.map(([x, y]) => new T.Vector2(x, y)))
    const tint = pick([0xfffbee, 0xffe0bd, 0xe7eee7, 0xe9e2d7, 0xffefdc])
    const tile = pick([1, 2, 4, 5, 1, 2, 5, 0, 3]),
      m = 'b' + tile
    // The custom pavilion keeps the surveyed collider and the old decoration seed.
    if (name === 'Pagelaran Karaton Surakarta') {
      rnd()
      continue
    }
    const ridge = Math.min(2.7, Math.sqrt(Math.abs(winding)) * 0.185)
    if (p.length === 4 && h < 9 && ridge > 1.2) {
      const corners = p.map(([x, z]) => [x, h, z])
      const middle = corners.reduce((a, v) => a.add(new V(...v)), new V()).multiplyScalar(0.25)
      middle.y += ridge
      const roof = pick([0xb85831, 0x8c4229, 0xbb714a, 0x78605a])
      for (let i = 0; i < 4; i++)
        tri('roof', roof, corners[i], corners[(i + 1) % 4], middle.toArray(), [0, 0, 3, 0, 1.5, 2])
    } else fill(p, h, pick([0x9e573e, 0xc67147, 0x99573e, 0x979596, 0x8c4433]))
    for (let j = 0; j < p.length; j++) {
      let [x, z] = p[j],
        [u, v] = p[(j + 1) % p.length]
      if (winding > 0) {
        ;[x, u] = [u, x]
        ;[z, v] = [v, z]
      }
      const l = Math.hypot(u - x, v - z)
      if (l < 0.01) continue
      let a = (u - x) / l,
        b = (v - z) / l
      const pt = (d, y, n = 0) => [x + a * d - b * n, y, z + b * d + a * n]
      if (establishment?.[0] === j) {
        facadeAt(establishment, pt, l, h)
        continue
      }
      // Match commercial frontages to their nearest large road, including side streets.
      const r = l > 3.55 ? nearest((x + u) / 2, (z + v) / 2, major) : null
      const facing =
        !establishment &&
        name !== 'Pasar Triwindu' &&
        !(cx > 745 && cx < 827 && offset < 0) &&
        !(cx < -550 && cx > -800 && offset > 0) &&
        r &&
        r.dist < 37 &&
        (r.v - (z + v) / 2) * a - (r.u - (x + u) / 2) * b > r.dist * 0.54
      if (!facing) {
        if (near && l > 3.55 && r.dist < 46 && h > 2.8) details(pt, l, h, tile)
        wall(
          x,
          z,
          u,
          v,
          0,
          h,
          tint,
          m,
          Math.max(0.5, Math.round(l / 4.5)),
          Math.max(1, Math.round(h / 3.6)),
        )
        continue
      }
      const bh = h >= 6 ? Math.min(7.15, h) : h
      if (h > bh)
        wall(
          x,
          z,
          u,
          v,
          bh,
          h - bh,
          tint,
          m,
          Math.max(0.5, Math.round(l / 4.5)),
          Math.max(1, Math.round((h - bh) / 3.5)),
        )
      const bays = clamp(Math.round(l / (bh >= 6 ? 7.6 : 5.1)), 1, 12),
        width = l / bays
      let last = -1
      for (let k = 0; k < bays; k++) {
        const start = k * width,
          end = start + width
        let index = Math.floor(rnd() * 8) + (bh >= 6 ? 8 : 0)
        if (last === index) index = ((index + 3) % 8) + (bh >= 6 ? 8 : 0)
        if (near && cx > 129 && cx < 170 && offset < 0) index = bh >= 6 ? 8 + ((k * 3 + 1) % 8) : 7
        // Keep the small bays west of Sekutu distinct on this side of Pasar Pon.
        if (r.n === 'Jl. Slamet Riyadi' && offset < 0 && bh < 6) {
          if (Math.round(cx) === 256) index = k === 0 ? 4 : 2
          if (Math.round(cx) === 268) index = k === 0 ? 0 : 5
          if (Math.round(cx) === 278) index = 7
        }
        last = index
        bay(index, pt(start, 0), pt(end, 0), pt(end, bh), pt(start, bh))
        const detailed = near && r.n === 'Jl. Slamet Riyadi'
        const y = Math.max(detailed ? 2.21 : 0, bh * (index >= 12 ? 0.46 : index >= 8 ? 0.35 : 0.605))
        const ledge = pick([0x674434, 0x813e30, 0x24383c, 0xebe5d9, 0x5d625c])
        quad('flat', ledge, pt(start, y), pt(end, y), pt(end, y - 0.12, 1.17), pt(start, y - 0.12, 1.17))
        bar(pt(start, y - 0.17, 1.17), pt(end, y - 0.17, 1.17), 0.083, ledge)
        for (let d of [start + 0.12, end - 0.12]) {
          bar(pt(d, 0, 0.04), pt(d, bh, 0.04), 0.115, 0xc0b6a3)
          bar(pt(d, y - 0.62, 0.04), pt(d, y - 0.15, 1.07), 0.039, 0x4a4942)
        }
        if (near && k === 0 && bh > 5.8 && (!detailed || (index >= 8 && index < 12))) {
          quad(
            'flat',
            0xe8e1cc,
            pt(0.17, 4.24, 0.47),
            pt(1.09, 4.24, 0.47),
            pt(1.09, 4.85, 0.47),
            pt(0.17, 4.85, 0.47),
          )
          for (let i = 0; i < 6; i++)
            bar(pt(0.23, 4.33 + i * 0.072, 0.48), pt(0.83, 4.33 + i * 0.072, 0.48), 0.018, 0x555759)
        }
        if (detailed) dress(pt, start, end, bh, index, y)
        // Recessed shop entrance apron.
        quad(
          detailed ? 'threshold' : 'flat',
          detailed ? 0xfff7dc : 0xa39f94,
          pt(start, 0.033),
          pt(end, 0.033),
          pt(end, 0.033, 1.27),
          pt(start, 0.033, 1.27),
        )
      }
      bar(pt(0, h), pt(l, h), 0.135, 0x625143)
    }
  }
  // New lots use the same textures but avoid generating detailed shop interiors
  // for every side street. Do not advance the centre's seeded decoration stream.
  const centreSeed = seed
  function shopsOnLots(lots) {
    for (const [h, , p] of lots) {
      const xs = p.map(([x]) => x), zs = p.map(([, z]) => z)
      colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
      const tint = pick([0xfffbee, 0xffe0bd, 0xe7eee7, 0xe9e2d7])
      const tile = 'b' + pick([0, 1, 2, 3, 4, 5])
      const roof = pick([0xb85831, 0x8c4229, 0xbb714a, 0x78605a])
      const peak = [(xs[0] + xs[2]) / 2, h + 1.75, (zs[0] + zs[2]) / 2]
      for (let i = 0; i < 4; i++) {
        const [x, z] = p[i], [u, v] = p[(i + 1) % 4]
        const top = [x, h, z], end = [u, h, v]
        tri('roof', roof, top, end, peak, [0, 0, 3, 0, 1.5, 2])
        const base = i === 0 ? Math.min(h, 5) : 0
        if (base) {
          const index = pick([0, 1, 2, 3, 4, 6, 7])
          // Parcels either side of a road have opposite winding.
          if ((u-x)*(zs[2]-z) > (v-z)*(xs[2]-x))
            bay(index, [u, 0, v], [x, 0, z], [x, base, z], [u, base, v])
          else bay(index, [x, 0, z], [u, 0, v], [u, base, v], [x, base, z])
        }
        if (base < h) wall(x, z, u, v, base, h - base, tint, tile, 2, Math.ceil((h - base) / 4))
      }
    }
  }
  shopsOnLots(data.west.buildings)
  // Eastern OSM outlines include concave houses, unlike the generated western rectangles.
  for (const [h, , p] of [...data.east.buildings, ...data.north.buildings, ...data.heritage.nearby]) {
    const xs = p.map(([x]) => x), zs = p.map(([, z]) => z)
    colliders.push({ p, x: Math.min(...xs), u: Math.max(...xs), z: Math.min(...zs), v: Math.max(...zs) })
    const tint = pick([0xfffbee, 0xffe0bd, 0xedf2de, 0xefefe9])
    const tile = 'b' + pick([0, 1, 3, 4, 5])
    fill(p, h, pick([0x924329, 0xc37652, 0x884b35, 0x84685a]))
    edges([...p, p[0]], (x, z, a, b, l) =>
      wall(x, z, x + a * l, z + b * l, 0, h, tint, tile, Math.max(1, Math.round(l / 6)), Math.ceil(h / 4)))
  }
  shopsOnLots(data.manahan.buildings)
  shopsOnLots(data.keraton.buildings)
  shopsOnLots(data.pasarGede.buildings)
  shopsOnLots(data.heritage.buildings)
  shopsOnLots(data.kartasura.buildings)
  shopsOnLots(data.sukoharjo.buildings)
  shopsOnLots(data.wonogiri.buildings)
  // Preserve the surveyed footprints. Four-sided houses get tiled roofs.
  for (const [h, id, p] of [...data.kartasura.nearby, ...data.sukoharjo.nearby,...data.wonogiri.nearby, ...batara.nearby]) {
    const xs = p.map(q=>q[0]), zs = p.map(q=>q[1])
    colliders.push({p,x:Math.min(...xs),u:Math.max(...xs),z:Math.min(...zs),v:Math.max(...zs)})
    const roof = [0xa65c3c,0x87412c,0xa04729,0x8f7566,0xbf6945][id%5]
    if (p.length===4) {
      const apex = [xs.reduce((a,b)=>a+b)/4,h+1.8,zs.reduce((a,b)=>a+b)/4]
      for (let j=0;j<4;j++){
        const [x,z]=p[j], [u,v]=p[(j+1)%4]
        tri('roof',roof,[x,h,z],[u,h,v],apex,[0,0,3,0,1.5,2])
      }
    } else fill(p,h,roof)
    edges([...p,p[0]],(x,z,a,b,l)=>wall(x,z,x+a*l,z+b*l,0,h,0xffefda,'b'+(id%6),Math.max(1,Math.round(l/6)),Math.ceil(h/4)))
  }
  seed = centreSeed
  const junctions = [-985, -665, -540, -296, -16, 212, 353, 482, 960]
  const close = (x, r) => junctions.some((j) => Math.abs(j - x) < r)
  // Signs along the main corridor. The second line uses the local Javanese typeface.
  function board(id, text, bg, fg = '#ffffff', second = '') {
    mat(
      id,
      texture(768, 204, (c) => {
        c.fillStyle = bg
        c.fillRect(0, 0, 768, 204)
        c.strokeStyle = fg
        c.lineWidth = 4
        c.strokeRect(8, 8, 752, 188)
        c.fillStyle = fg
        c.textAlign = 'center'
        c.font = 'bold ' + (second ? 59 : 97) + 'px Arial'
        c.fillText(text, 384, second ? 76 : 138, 720)
        if (second) {
          c.font = '52px Jawa'
          c.fillText(second, 384, 148, 698)
        }
      }),
    )
  }
  board('avenue', 'JL. BRIGJEN SLAMET RIYADI', '#11554b')
  mat(
    'aksara',
    texture(768, 150, (c) => {
      c.fillStyle = '#134e44'
      c.fillRect(0, 0, 768, 150)
      c.strokeStyle = c.fillStyle = '#fffde8'
      c.lineWidth = 4
      c.strokeRect(6, 6, 756, 138)
      c.textAlign = 'center'
      c.font = '64px Jawa'
      c.fillText('ꦗꦭꦤ꧀ꦱ꧀ꦭꦩꦼꦠ꧀ꦫꦶꦪꦢꦶ', 384, 94, 700)
    }),
  )
  board('market', 'PASAR PON', '#155052')
  board('sri', 'SRIWEDARI', '#155052')
  board('glad', 'GLADAG', '#155052')
  board('bst', 'BATIK SOLO TRANS', '#91381b')
  board('coffee', 'KOPI  •  SOLO', '#523126', '#ffe1ad')
  board('batik', 'BATIK   SOLO', '#722917', '#ffda79')
  mat('name-stalls', texture(1024, 960, paintMenus))
  function place(X, S) {
    const [x, z, a, b] = mainAt(X, S)
    const at = (d, y, s) => [x + d * a - b * s, y, z + d * b + a * s]
    const tube = (p, q, r, c) => bar(at(...p), at(...q), r, c)
    function panel(id, d, y, s, w, h) {
      quad(
        id,
        0xffffff,
        at(d, y, s - w / 2),
        at(d, y, s + w / 2),
        at(d, y + h, s + w / 2),
        at(d, y + h, s - w / 2),
      )
    }
    function face(id, d, y, s, w, h) {
      const f = S < 0 ? 1 : -1
      quad(
        id,
        0xffffff,
        at(d - (w / 2) * f, y, s),
        at(d + (w / 2) * f, y, s),
        at(d + (w / 2) * f, y + h, s),
        at(d - (w / 2) * f, y + h, s),
      )
    }
    const cap = (d, y, s, w, b, c) =>
      quad(
        'flat',
        c,
        at(d - w / 2, y, s - b / 2),
        at(d + w / 2, y, s - b / 2),
        at(d + w / 2, y, s + b / 2),
        at(d - w / 2, y, s + b / 2),
      )
    return { at, tube, panel, face, cap }
  }
  for (let X of [-1000, -570, -320, -44, 160, 323, 450, 913]) {
    const { panel, tube } = place(X, -8.1)
    tube([0, 0, 0], [0, 3.84, 0], 0.062, 0x586263)
    for (const side of [-1, 1]) {
      panel('avenue', side * 0.074, 3.32, 0, -side * 2.87, 0.49)
      panel('aksara', side * 0.074, 2.8, 0, -side * 2.58, 0.48)
    }
  }
  board('radya', 'RADYA PUSTAKA', '#155052')
  board('ngar', 'NGARSOPURO', '#155052')
  const stops = [
    ...busStops.map((stop) => [stop.X, -8.95, stop.key]),
    [-882, 12.45, 'sri'],
    [298, 11.1, 'market'],
  ]
  const inShelter = (X) => busStops.some((stop) => Math.abs(stop.X - X) < 5)
  function row(X, S, half, r, h) {
    const [x, z, a, b] = mainAt(X, S)
    const count = Math.max(1, Math.ceil((half * 2) / r))
    for (let i = 0; i <= count; i++)
      furniture.circle(...along(x, z, a, b, ((2 * i) / count - 1) * half, 0), r, h)
  }
  museumCourtyard(furniture, mainAt)
  for (const [X, S, id] of stops) {
    row(X, S, 1.9, 0.24, 0.8)
    // Elevated surfaces block the lens, but leave the walkway below clear.
    const [cx, cz, ax, az] = mainAt(X, S)
    furniture.rectangle(cx, cz, ax, az, 3.33, 1.31, 3.65, 3.4)
    const board = (d, s, w, depth, y, h) =>
      furniture.rectangle(...along(cx, cz, ax, az, d, s), ax, az, w, depth, y + h, y)
    board(0, -Math.sign(S) * 1.08, 3, 0.025, 2.69, 0.69)
    const endBoard = S < 0 && (id === 'sri' || id === 'glad')
    if (endBoard) board(-3.11, 1.09, 0.025, 0.775, 2.7, 0.55)
    else board(-3.11, 0, 0.025, 1.03, 2.59, 0.72)
    for (const d of [-3, 3])
      for (const n of [-1, 1]) {
        const [x, z, a, b] = mainAt(X, S + n)
        furniture.circle(...along(x, z, a, b, d, 0), 0.106, 3.5)
      }
    const { tube, face, panel, cap } = place(X, S)
    const dark = 0x364244,
      orange = 0xc75921
    for (const d of [-3, 3]) for (const s of [-1, 1]) tube([d, 0.01, s], [d, 3.53, s], 0.097, dark)
    for (const y of [0.28, 0.52, 0.76, 1])
      tube([-3, y, Math.sign(S)], [3, y, Math.sign(S)], 0.042, 0x999c99)
    for (const s of [-1, 1]) tube([-3.26, 3.53, s], [3.26, 3.53, s], 0.21, orange)
    cap(0, 3.61, 0, 6.65, 2.61, 0x39444c)
    face('bst', -1.51, 2.69, -Math.sign(S) * 1.08, 2.95, 0.69)
    face(id, 1.51, 2.69, -Math.sign(S) * 1.08, 2.95, 0.69)
    // Keep the end board on the kerb-side post where a trunk (Sriwedari)
    // or a banner pole (Gladag) interrupts the view down the pavement.
    if (endBoard) panel(id, -3.11, 2.7, 1.09, 1.55, 0.55)
    else panel(id, -3.11, 2.59, 0, 2.06, 0.72)
    for (let i = 0; i < 3; i++) cap(0, 0.55, i * 0.15 - 0.15, 4, 0.145, 0x9f5e37)
    for (let d of [-1.7, 1.7]) tube([d, 0, 0], [d, 0.55, 0], 0.09, dark)
  }
  const stalls = menus.map(({ X }) => X), benches = []
  for (const [index, X] of stalls.entries()) {
    row(X, -13.8, 0.45, 0.91, 2.4)
    cart(place(X, -13.8), index, { tri, quad, bar, lamp })
  }
  // Shop signs across the road are independent of vendor relocation.
  for (const X of [-448, -249, -107, 65, 593, 752]) {
    if (atPlatform(X + 5)) continue
    const shop = place(X + 5, 12.3)
    shop.tube([0, 0, 0], [0, 5.2, 0], 0.086, 0x48403a)
    shop.panel(X % 2 ? 'coffee' : 'batik', -0.1, 4.15, 0, 2.55, 0.89)
  }
  for (let X = -1060; X < 945; X += 23) {
    if (atPlatform(X) || close(X, 14) || [-729, -394, -595].some((t) => Math.abs(t - X) < 7)) continue
    benches.push(X)
    row(X, X < -820 ? 12.9 : 10.35, 0.89, 0.305, 1.16)
    const { tube } = place(X, X < -820 ? 12.7 : 10.15)
    for (let i = 0; i < 4; i++) tube([-1, 0.52, i * 0.136], [1, 0.52, i * 0.136], 0.084, 0x834021)
    for (let y of [0.82, 1.03]) tube([-1, y, 0.46], [1, y, 0.46], 0.09, 0x74422a)
    for (let d of [-0.86, 0.86]) {
      tube([d, 0.01, 0.41], [d, 1.06, 0.48], 0.05, 0x29312a)
      tube([d, 0.01, 0], [d, 0.56, 0], 0.05, 0x29312a)
    }
  }
  // Parked scooters, grouped by 130 m city block with the rest of the street furniture.
  const rimColor = 0x8c8580,
    black = 0x231f21
  function parked(X, side, slant, paint) {
    parkBike(...mainAt(X, side), slant, paint)
  }
  function parkBike(x, z, a, b, slant, paint) {
    const angle = Math.atan2(b, a) + slant,
      s = sin(angle),
      c = cos(angle)
    for (const d of [-0.58, 0, 0.58]) furniture.circle(x + c * d, z + s * d, 0.3, 1.15)
    const point = (d, y, w) => [x + c * d - s * w, y + 0.03, z + s * d + c * w]
    const line = (p, q, r, color) => bar(point(...p), point(...q), r, color)
    for (let j of [-1, 1]) {
      let d = j * 0.59
      const wheel = (i, r) => point(d + cos((i * PI) / 7) * r, 0.294 + sin((i * PI) / 7) * r, 0)
      for (let i = 0; i < 14; i++) {
        bar(wheel(i, 0.244), wheel(i + 1, 0.244), 0.064, black)
        if (i % 2 === 0) bar(point(d, 0.294, 0), wheel(i, 0.215), 0.018, rimColor)
      }
      line([d, 0.294, 0], [j * 0.37, 0.673, 0], 0.051, black)
      line([-0.41, 0.92, 0], [-0.44, 1.025, 0.36 * j], 0.024, black)
      line([-0.44, 1.025, 0.3 * j], [-0.5, 1.2, 0.36 * j], 0.012, black)
      line([-0.5, 1.2, 0.32 * j], [-0.5, 1.2, 0.4 * j], 0.041, black)
    }
    line([-0.43, 0.745, 0], [-0.51, 0.976, 0], 0.144, paint)
    line([-0.54, 0.9, 0], [-0.607, 0.923, 0], 0.088, 0xeee9d8)
    line([-0.432, 0.72, 0], [-0.22, 0.384, 0], 0.139, paint)
    line([-0.29, 0.32, 0], [0.316, 0.361, 0], 0.13, black)
    line([0.07, 0.525, 0], [0.624, 0.654, 0], 0.207, paint)
    line([0.037, 0.707, 0], [0.586, 0.8, 0], 0.147, black)
    line([0.61, 0.68, 0], [0.742, 0.719, 0], 0.087, 0xc22310)
    line([0.134, 0.244, 0.145], [0.78, 0.355, 0.145], 0.072, 0x625f5f)
  }
  for (const X of [
    -946, -874, -735, -636, -465, -377, -238, -170, -49, 72, 136, 157, 178, 257, 317, 393, 469, 548, 622,
    733, 824, 899,
  ]) {
    const side = X % 2 ? -14.14 : 12.7
    if (side > 0 && atPlatform(X)) continue
    for (let j = 0; j < 4; j++)
      parked(X + j * 1.18, side, -1.14 + 0.29 * sin(j + X), [0x293849, 0xb62017, 0xf4f4f4, 0x3a3a3a][j])
  }
  function pole(x, z, a, b, side) {
    furniture.circle(x, z, 0.18, 8)
    const tip = (d, s, y) => [x + a * d - b * s, y, z + b * d + a * s]
    lamp(tip(0, -side * 3.05, 7.99), 'road')
    bar(tip(0, 0, 0), tip(0, 0, 8), 0.126, 0x313e3d)
    bar(tip(0, 0, 6.4), tip(0, -side * 1.3, 7.8), 0.07, 0x2a3739)
    bar(tip(0, 0, 7.8), tip(0, -side * 3.25, 8.2), 0.072, 0x283a3f)
    bar(tip(0, -side * 2.45, 8.13), tip(0, -side * 3.65, 8.23), 0.16, 0x29373a)
    bar(tip(0, 0, 0), tip(0, 0, 1.3), 0.21, 0x213833)
  }
  function flag(x, z, a, b) {
    furniture.circle(x, z, 0.07, 5.4)
    bar([x, 0, z], [x, 5.4, z], 0.05, 0xd7d2c6)
    const pt = (i, j) => [
      x + a * i * 0.32 + b * sin(i * 1.5) * 0.14,
      5.35 - j * 0.46 - i * 0.036 + sin(i * 1.4) * 0.06,
      z + b * i * 0.32 - a * sin(i * 1.5) * 0.14,
    ]
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++) {
        const c = j ? 0xffffff : 0xf5131e
        const u = i / 5,
          v = (i + 1) / 5
        tri('flag', c, pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), [u, 0, v, 0, v, 1])
        tri('flag', c, pt(i + 1, j + 1), pt(i, j + 1), pt(i, j), [v, 1, u, 1, u, 0])
      }
  }
  // Low roadside planters and benches along the pedestrian walk.
  function planter(X, s) {
    if (s < 0 && routes.some(([, pickup]) => Math.abs(X + 1.5 - pickup) < 2.8)) return
    row(X + 1.43, s, 1.25, 0.41, 0.66)
    const [x, z, a, b] = mainAt(X, s)
    for (let i of [-1, 1]) {
      let [u, v] = along(x, z, a, b, 0, i * 0.38),
        [q, r] = along(x, z, a, b, 3, i * 0.38)
      wall(u, v, q, r, 0.01, 0.46, 0x847f73)
      wall(u, v, q, r, 0.41, 0.1, 0xb7b1a5)
    }
    for (let d of [0, 3]) {
      let [u, v] = along(x, z, a, b, d, 0.38),
        [q, r] = along(x, z, a, b, d, -0.38)
      wall(u, v, q, r, 0.01, 0.5, 0xaaa699)
    }
    strip(x, z, a, b, 0, 0, 3, 0.76, 0.51, 0x483d2a)
    for (let i = 0; i < 9; i++) {
      const [u, v] = along(x, z, a, b, 0.16 + i * 0.333, 0.15 * cos(i * 3))
      for (let j = 0; j < 7; j++) {
        const t = j * 2.4 + i,
          height = 0.22 + 0.15 * sin(X + i + j * 5)
        const tip = (d, w, h) => [u + d * cos(t) - w * sin(t), h, v + d * sin(t) + w * cos(t)]
        quad(
          'flat',
          [0x486f28, 0x769131, 0x35532d, 0x738c45][j % 4],
          tip(0, 0, 0.5),
          tip(0.13, -0.063, 0.56 + height * 0.62),
          tip(0.25, 0, 0.54 + height),
          tip(0.13, 0.064, 0.56 + height * 0.62),
        )
      }
    }
  }
  for (const center of [-729, -595, -394]) {
    for (const s of [-1, 1])
      for (const d of [13.2, 20, 28, 35]) {
        const [u, v] = mainAt(center + d * s, 16 + 0.55 * d)
        tree(u, v, 12 + rnd() * 5)
      }
  }
  for (let X = -1090; X < 960; X += 4) {
    const [x, z, a, b] = mainAt(X)
    // Leave clearance for the railcar, including its overhang on bends.
    const south = X < -820 ? 12.5 : 10
    if (!close(X, 10)) {
      for (let s of [-3.7, 0])
        if (X % 8 === -2 || X % 8 === 6) strip(x, z, a, b, 0, s, 3.7, 0.14, 0.034, 0xefede2, 'paint')
      for (let side of [-1, 1]) {
        if (side > 0 && atPlatform(X)) continue
        kerb(X, side, south)
        if ((X + 1090) % 24 === 0)
          strip(x, z, a, b, 1.6, side * 7.119, 0.74, 0.346, 0.031, 0xffffff, 'drain')
        if (side < 0 && inShelter(X)) continue
        if ((X + 1090) % 16 === 4)
          planter(X === 258 && side < 0 ? 254 : X, side < 0 ? -8.02 : south + 0.22)
        if ((X + 1090) % 48 === 0) flag(...along(x, z, a, b, 0, side < 0 ? -8.05 : south + 0.25), a, b)
        if ((X + 1090) % 32 === 8 && Math.abs(X + 729) >= 10 && !(X === 262 && side < 0))
          pole(...along(x, z, a, b, 0, side < 0 ? -7.8 : south), a, b, side)
        if (
          (X + 1090) % 16 === 8 &&
          Math.abs(X - 167) > 9 &&
          ![-729, -595, -394].some((t) => Math.abs(t - X) < (side > 0 ? 12 : 6)) &&
          ![298, -901, -882, -614, 885, 156].some((t) => Math.abs(t - X) < 4)
        ) {
          // Centre the tree between the two shop fronts, clear of the doors.
          const offset = rnd() * 3
          const inGap = X === 262 && side < 0
          const underSign = side < 0 && [-705, -349, 169].some(u => u > X && u-X < 23)
          tree(
            ...along(
              x,
              z,
              a,
              b,
              inGap ? -3.48 : offset,
              side * (close(X, 21) ? 13.6 : side < 0 ? 9.12 : south + 0.85),
            ),
            11.4 + rnd() * 6.8,
            underSign ? 5.1 : inGap ? 6.5 : close(X, 36) ? 8.4 : Infinity,
            true,
          )
        }
      }
    }
  }
  for (const { x, z, a, b, l } of major) {
    for (let j = 6; j < l; j += 19)
      for (let s of [-1, 1]) {
        let [u, v] = along(x, z, a, b, j, s * (6 + rnd() * 2))
        if (Math.abs(v - 0.306 * u + 43) > 25) tree(u, v, 6 + rnd() * 5)
      }
  }
  for (let i = 0; i < 1800; i++) {
    let x = rnd() * 2190 - 1050,
      z = rnd() * 1590 - 850
    if (Math.abs(z - 0.306 * x + 43) > 34 && nearest(x, z, roads).dist > 6) tree(x, z, 6 + rnd() * 7)
  }
  for (let X = -1080; X < 920; X += 38) {
    const [x, z, a, b] = mainAt(X, X < -820 ? 13 : 12)
    if (!atPlatform(X) && !close(X, 8) && ![-729, -394, -595].some((t) => Math.abs(t - X) < 11)) {
      bar([x, 0, z], [x, 10, z], 0.17, 0x534b45)
      bar([x - b * 1.3, 9.8, z + a * 1.3], [x + b * 1.3, 9.8, z - a * 1.3], 0.1, 0x3c3330)
    }
    for (let s of [-1, 0, 1, 1.45])
      for (let i = 0; i < 6; i++) {
        let pt = (j) => [
          x + (38 * j) / 6 - b * s,
          9.88 - sin((j * PI) / 6) * 0.91 - (s > 1 ? 1.6 : 0),
          z + (((38 * b) / a) * j) / 6 + a * s,
        ]
        bar(pt(i), pt(i + 1), 0.029, 0x221d21)
      }
  }
  cityWalk({ lamp, mat, texture, place, close, stops, row })
  const lights = signals(scene, junctions, mainAt, strip, bar)
  // The inside corner of the one-way exit mirrors Diponegoro.
  // Both signs use the same size, local lettering and reflective border.
  for (const [frame, name, d, s] of [
    [gatot, 'JL. GATOT SUBROTO', -13, 4.8],
    [teuku, 'JL. TEUKU UMAR', 10, 5.2],
  ]) {
    const at = (u, v, h) => {
      const [x, z] = frame(u, v)
      return [x, h, z]
    }
    const sign = 'road' + name
    board(sign, name, '#075444')
    if (frame === teuku) bar(at(d,s,0),at(d,s,4.1),.14,0x314144)
    furniture.circle(...frame(d,s).slice(0,2),.17,4.1)
    for (const k of [-1,1]) {
      const u = d - k*.16
      quad(sign,0xffffff,at(u,s-1.8*k,3.05),at(u,s+1.8*k,3.05),at(u,s+1.8*k,3.99),at(u,s-1.8*k,3.99))
    }
    for(const distance of [26,56,86]) {
      const u = frame === gatot ? -distance : distance
      const v = distance === 56 ? -4.65 : 4.65
      furniture.circle(...frame(u,v).slice(0,2),.15,7)
      bar(at(u,v,0),at(u,v,7.23),.132,0x39484c)
      bar(at(u,v,7.18),at(u,v*.28,7.18),.106,0x39484c)
      bar(at(u,v,6.04),at(u,v*.62,7.18),.065,0x39484c)
      bar(at(u-.45,v*.28,7.06),at(u+.45,v*.28,7.06),.19,0xfff4d3)
      lamp(at(u,v*.28,6.95),'road')
    }
  }
  // Local street hardware. The lettering is shared by both faces.
  {
    const point = (d, s, y) => {
      const [x, z] = incoming(d, s)
      return [x, y, z]
    }
    function roundCorner(point) {
      const arc = (i, width, y) => {
        const angle = i * PI / 24
        const r = corner.radius - width
        return point(corner.d + r * sin(angle), corner.s + r * cos(angle), y)
      }
      const apex = point(-6.47, -3.91, .016)
      const uv = ([x,,z]) => [x / 32, z / 14]
      for (let i = 0; i < 12; i++) {
        const u = arc(i, 0, .016), v = arc(i + 1, 0, .016)
        tri('avenueRoad', 0xa1a5a9, apex, u, v, [...uv(apex), ...uv(u), ...uv(v)])
        const c = i % 2 ? 0x373735 : 0xdedbd0
        quad('flat', c, arc(i, 0, .025), arc(i+1, 0, .025), arc(i+1, 0, .116), arc(i, 0, .116))
        quad('flat', c, arc(i, 0, .116), arc(i+1, 0, .116), arc(i+1, .18, .116), arc(i, .18, .116))
        quad('flat', c, arc(i, .18, .116), arc(i+1, .18, .116), arc(i+1, .18, .008), arc(i, .18, .008))
      }
    }
    roundCorner(point)
    roundCorner((d,s,y) => {
      const [x,z] = teuku(-d,s)
      return [x,y,z]
    })
    const sign = mat(
      'guideDiponegoro',
      texture(1024, 200, (c) => {
        c.fillStyle = '#005645'
        c.fillRect(0, 0, 1024, 200)
        c.strokeStyle = '#f8ffed'
        c.lineWidth = 7
        c.strokeRect(10, 10, 1004, 180)
        c.fillStyle = '#ffdf86'
        c.font = 'bold 43px Arial'
        c.textAlign = 'center'
        c.fillText('S U R A K A R T A', 512, 64)
        c.fillStyle = '#f9fffc'
        c.font = 'bold 97px Arial'
        c.fillText('JL. DIPONEGORO', 512, 161)
      }),
    )
    for (const s of [-1, 1]) {
      const d = -8.1 - s * 0.16
      quad(
        sign,
        0xffffff,
        point(d, -5.5 - 1.63 * s, 3.14),
        point(d, -5.5 + 1.63 * s, 3.14),
        point(d, -5.5 + 1.63 * s, 3.78),
        point(d, -5.5 - 1.63 * s, 3.78),
      )
    }
    for (const [d, s] of [
      [-13.6, 4.55],
      [-32, -4.7],
      [-56, 4.7],
      [-80, -4.7],
    ]) {
      const end = s * 0.31
      furniture.circle(...incoming(d, s).slice(0, 2), 0.15, 7)
      bar(point(d, s, 0), point(d, s, 7.25), 0.124, 0x40525a)
      bar(point(d, s, 6.2), point(d, s * 0.64, 7.23), 0.067, 0x40525a)
      bar(point(d, s, 7.22), point(d, end, 7.22), 0.09, 0x40525a)
      bar(point(d - 0.46, end, 7.15), point(d + 0.46, end, 7.15), 0.21, 0x314049)
      bar(point(d - 0.39, end, 7.03), point(d + 0.39, end, 7.03), 0.148, 0xfff2c3)
      lamp(point(d, end, 6.95), 'road')
    }
    furniture.circle(...incoming(-8.1, -5.5).slice(0, 2), 0.18, 7)
    // Short delineators leave the two zebra landings unobstructed.
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const d = -15.6 - i * 1.9,
          s = side * 4.18
        bar(point(d, s, 0), point(d, s, 0.72), 0.092, 0x27363e)
        bar(point(d, s, 0.52), point(d, s, 0.62), 0.095, 0xffc340)
        furniture.circle(...incoming(d, s).slice(0, 2), 0.1, 0.72)
      }
  }
  function guide(X, left, forward) {
    const [x, z, a, b] = mainAt(X),
      pt = (s, y) => [x - b * s, y, z + a * s]
    bar(pt(-7.8, 0), pt(-7.8, 8.2), 0.17, 0x556263)
    bar(pt(-7.8, 6.8), pt(2.45, 6.8), 0.15, 0x556263)
    bar(pt(-7.8, 4.7), pt(-4, 6.8), 0.1, 0x556263)
    const m = mat(
      'guide' + X,
      texture(1024, 344, (c) => {
        c.fillStyle = '#00764f'
        c.fillRect(0, 0, 1024, 344)
        c.strokeStyle = '#f9ffff'
        c.lineWidth = 9
        c.strokeRect(10, 10, 1004, 324)
        c.fillStyle = '#fff'
        c.font = 'bold 90px Arial'
        c.fillText(left, 178, 137, 795)
        c.fillText(forward, 178, 279, 795)
        for (const [y, r] of [
          [102, -PI / 2],
          [245, 0],
        ]) {
          c.save()
          c.translate(100, y)
          c.rotate(r)
          c.lineWidth = 15
          c.beginPath()
          c.moveTo(0, 49)
          c.lineTo(0, -42)
          c.moveTo(-41, -4)
          c.lineTo(0, -45)
          c.lineTo(41, -4)
          c.stroke()
          c.restore()
        }
      }),
    )
    const face = (s, h) => [x - b * s - a * 0.28, h, z + a * s - b * 0.28]
    quad(m, 0xffffff, face(-5.1, 5.52), face(2.15, 5.52), face(2.15, 7.95), face(-5.1, 7.95))
  }
  guide(169, 'Mangkunegaran', 'Gladag')
  guide(323, 'Teuku Umar', 'Gladag')
  guide(-349, 'Gajah Mada', 'Gladag')
  guide(-705, 'Dr. Soepomo', 'Ngarsopuro')
  // The west entrance to Pasar Triwindu faces Jalan Diponegoro. Its deep eaves
  // and the timber gable sit in front of the U-shaped market footprint.
  function triwindu() {
    const pt = (d, w, h) => [242 + 0.969 * d - 0.247 * w, h, -95 + 0.247 * d + 0.969 * w]
    const beam = (a, b, r = 0.12, c = 0x583622) => bar(pt(...a), pt(...b), r, c)
    const panel = (m, d, x1, x2, y1, y2, col = 0xffffff) =>
      quad(m, col, pt(d, x1, y1), pt(d, x2, y1), pt(d, x2, y2), pt(d, x1, y2))
    const roof = 0x9b5030
    mat(
      'triwindu',
      texture(1024, 168, (c) => {
        c.fillStyle = '#382014'
        c.fillRect(0, 0, 1024, 168)
        c.lineWidth = 6
        c.strokeStyle = '#b8964d'
        c.strokeRect(10, 10, 1004, 148)
        c.fillStyle = '#f8cb70'
        c.font = 'bold 94px Georgia'
        c.textAlign = 'center'
        c.fillText('PASAR TRIWINDU', 512, 115, 940)
      }),
    )
    for (let side of [-1, 1]) {
      const edge = side * 6.5
      quad('roof', roof, pt(14, edge, 7.8), pt(32, edge, 7.8), pt(32, 0, 12.65), pt(14, 0, 12.65), 6, 5)
      beam([14, edge, 7.8], [14, 0, 12.65], 0.16, 0x412b20)
      beam([13.9, edge, 7.84], [13.56, edge * 1.06, 8.12], 0.087)
      const w = side * 5.26
      for (let d of [16.1, 19.42]) {
        beam([d, w, 0], [d, w, 7.88], 0.284)
        beam([d, w, 0], [d, w, 1.24], 0.394, 0x3a332c)
      }
      panel('flat', 18.66, side * 5.6, side * 15.7, 0.05, 5.6, 0x725437)
      quad(
        'roof',
        roof,
        pt(15, side * 5.45, 4.33),
        pt(15, side * 16, 4.33),
        pt(20, side * 16, 6.85),
        pt(20, side * 5.45, 6.85),
        4,
        3,
      )
      for (let j = 0; j < 3; j++) {
        const q = side > 0 ? 5.8 + j * 3.23 : -9.03 - j * 3.23
        bay(
          [0, 7, 4][j],
          pt(18.57, q, 0),
          pt(18.57, q + 3.23, 0),
          pt(18.57, q + 3.23, 3.88),
          pt(18.57, q, 3.88),
        )
        beam([15.33, q, 0], [15.33, q, 4.58], 0.145)
      }
    }
    panel('flat', 14.57, -5.76, 5.76, 6.89, 7.86, 0x422717)
    tri('flat', 0x331d16, pt(14.58, -6.38, 7.77), pt(14.58, 6.38, 7.77), pt(14.58, 0, 12.65))
    for (let w = -6.15; w <= 6.15; w += 0.212) {
      const y = 12.4 - Math.abs(w) * 0.727
      beam([14.42, w, 7.67], [14.42, w, y], 0.071, Math.abs(w) < 1.39 ? 0x9f7041 : 0x644024)
    }
    beam([14, 0, 12.65], [32, 0, 12.65], 0.171, 0x61331f)
    beam([14, 0, 12.5], [14, 0, 13.13], 0.107)
    panel('flat', 16.8, -5.55, 5.55, 3.7, 7.84, 0x63442b)
    for (let j = 0; j < 24; j++) {
      let x = j * 0.441 - 5
      beam([16.71, x, 4.28], [16.71, x, 7.26], 0.034, 0x352114)
    }
    panel('triwindu', 15.72, -5.02, 5.02, 4.67, 6.29)
    for (const [h, e] of [
      [6.69, 14.3],
      [3.36, 13.95],
    ]) {
      quad(
        'roof',
        roof,
        pt(e, -6.47, h),
        pt(e, 6.47, h),
        pt(16.58, 6.47, h + 1.12),
        pt(16.58, -6.47, h + 1.12),
        6,
        1.5,
      )
      beam([e, -6.47, h], [e, 6.47, h], 0.148, 0x432b20)
    }
    panel('flat', 19.59, -5.3, 5.3, 0, 3.94, 0x251b12)
    for (let i of [-5, -3, 1, 3]) {
      bay(0, pt(19.54, i, 0), pt(19.54, i + 2, 0), pt(19.54, i + 2, 3.24), pt(19.54, i, 3.24))
    }
    for (let side of [-1, 1]) {
      for (let d of [8.2, 11.5]) beam([d, side * 5.7, 0], [d, side * 5.7, 1.06], 0.148, 0x363637)
    }
    const [fx, , fz] = pt(13, -5.66, 0)
    flag(fx, fz, -0.247, 0.969)
    // Keep the annex solid while leaving the front court open.
    const p = [
      [16, -15],
      [19, -15],
      [19, 15],
      [16, 15],
    ].map(([d, w]) => {
      const [x, y, z] = pt(d, w, 0)
      return [x, z]
    })
    colliders.push({ p, x: 252, z: -108, u: 268, v: -72 })
  }
  triwindu()
  purwosari({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture })
  soloKota({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, parked: parkBike })
  // Western avenue, clear of junctions, the parallel railway and station access.
  const sideRoads = roads.filter((r) => r.x < -1100 && r.n !== 'Jl. Slamet Riyadi')
  for (let X = -2260; X < -1100; X += 4) {
    const [x, z, a, b] = mainAt(X)
    if (nearest(x, z, sideRoads).dist < 11) continue
    if (X % 8 === 0) strip(x, z, a, b, 0, 0, 3.5, .12, .031, 0xf8edde, 'paint')
    kerb(X, -1, 12.5)
    if (X % 20 === 0) {
      const [u, v] = mainAt(X, -9)
      if (nearest(u, v, sideRoads).dist > 6) tree(u, v, 11 + rnd() * 5, 8, true)
    }
    if (X % 40 === -8) pole(...mainAt(X, -8), -1)
    if (X % 40 === -16) flag(...mainAt(X, -8))
  }
  balapan(data.north, { lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture,
    parked: parkBike, edges, fill, along })
  manahan({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, parked: parkBike })
  placePalace = true
  keraton({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture })
  pasarGede({ lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, parked: parkBike })
  heritage(data.heritage, { lamp, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, edges, fill })
  // Keep the crowns off the centre of each carriageway and leave junctions open.
  const westRoads = roads.filter(r => r.x < -2770)
  for (const { x, z, a, b, l, w } of westRoads) {
    if (x >= -2830 || w < 8 || Math.hypot(x+9191,z+2169)<54) continue
    for (const sign of [-1, 1]) {
      for (let d = 7 + rnd()*9; d < l - 4; d += 16 + rnd()*15) {
        const [u,v] = along(x,z,a,b,d,sign*(w/2+1.45))
        if (nearest(u,v,westRoads).dist < w/2+1) continue
        if ((Math.abs(u+8780)<26 && Math.abs(v+2030)<27) || Math.hypot(u+9123,v+2156)<12) continue
        tree(u,v,7+rnd()*5,7)
      }
    }
  }
  const districtKit = { lamp, mats, quad, tri, bar, strip, mat, texture, tree, flag, colliders, furniture, edges, fill, roads, nearest, parked: parkBike }
  const kartasuraSignals = kartasura(data.kartasura, districtKit)
  sukoharjo(data.sukoharjo, districtKit)
  wonogiri(data.wonogiri, districtKit)
  southernRail(network, { ...districtKit, along })
  const spbu = buildStation(scene, {texture,lamp,furniture,compact,paving:mats.flat})
  const market = buildMarket(scene, mainAt, {texture, lamp, furniture, compact})
  const warung = buildWarung(mainAt, { quad, tri, bar, mat, texture, lamp, furniture })
  const showTrees = grove(scene, roadsideTrees, mats, texture)
  const flagDepth = flutter(mats.flag, mats.canopy.userData.wind)
  let chunks = []
  for (const [key, cell] of cells) {
    let [x, z, span] = key.split(',').map(Number),
      group = new T.Group()
    for (const [m, g] of Object.entries(cell)) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(g.pos, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.uv, 2))
      geo.setAttribute('color', new T.Float32BufferAttribute(g.color, 3))
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, mats[m === 'fine' ? 'flat' : m])
      if (m === 'flag') mesh.customDepthMaterial = flagDepth
      mesh.castShadow = ![
        'fine',
        'asphalt',
        'avenueRoad',
        'sloLand',
        'palaceField',
        'palaceGrass',
        'sloFloor',
        'shopGlass',
        'walk',
        'drain',
        'drips',
        'shade',
        'kerb',
      ].includes(m)
      // At 1536 texels over 118 m the flat markings and shallow facade
      // overlays duplicate shadows of the pavement or the solid wall.
      if (compact && (m.startsWith('name-') || m.startsWith('guide') ||
        ['pavers', 'paint', 'threshold', 'fittings', 'roster', 'etalase', 'cloth', 'kawung'].includes(m))) {
        mesh.castShadow = false
      }
      mesh.receiveShadow = !['trees', 'shade'].includes(m)
      group.add(mesh)
    }
    // Cell vertices are in world coordinates. Wind runs in the shaders.
    group.traverse((object) => {
      object.matrixAutoUpdate = false
      object.matrixWorldAutoUpdate = false
    })
    scene.add(group)
    // Include the half diagonal so a cell cannot disappear under the camera.
    const range = span === 32 ? (compact ? 52 : 69) : 345
    chunks.push({ x: (x + .5) * span, z: (z + .5) * span, group, range2: range * range })
  }
  cells.clear()
  const buildings = neighbourhoodIndex(32)
  for (const c of colliders) buildings.insert(c)
  function blocked(x, z, r) {
    return buildings.hits(x, z, r, (c) => {
      if (x < c.x - r || x > c.u + r || z < c.z - r || z > c.v + r) return false
      let inside = false,
        p = c.p
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        let [a, b] = p[i],
          [u, v] = p[j]
        if (b > z != v > z && x < ((u - a) * (z - b)) / (v - b) + a) inside = !inside
        let dx = u - a,
          dz = v - b,
          t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1), 0, 1)
        if ((a + t * dx - x) ** 2 + (b + t * dz - z) ** 2 < r * r) return true
      }
      return inside
    })
  }
  return {
    materials: mats,
    fixtures,
    warung,
    market,
    spbu,
    roadsideTrees,
    furniture,
    shelterBlocked: shelterParking(stops, mainAt, furniture, busStops),
    roads,
    lights,
    mainAt,
    stops,
    stalls,
    benches,
    blocked,
    show(x, z, clock = 0) {
      market.show(x, z)
      this.illuminate?.(x, z)
      if (x < -7800) kartasuraSignals(clock)
      showTrees(x, z)
      for (let c of chunks) c.group.visible = (c.x - x) ** 2 + (c.z - z) ** 2 < c.range2
    },
  }
}
