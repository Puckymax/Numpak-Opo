import * as T from 'three'
import data from './batara-data.json'
import { stationKit } from './station-kit'
import { bataraNetwork, trainLength } from './transit-sim.mjs'
import { levelCrossing } from './level-crossing.mjs'
import { platformAt } from './foot.mjs'
import { modelling, batchTransit } from './vehicles'

export function prepareRail(city) {
  // Only remove lots and trees in the right of way. Keep 3I/3J source arrays intact.
  for (const [district, lists] of Object.entries(data.exclude)) {
    for (const [key, indices] of Object.entries(lists)) {
      const cut = new Set(indices)
      city[district][key] = city[district][key].filter((_, i) => !cut.has(i))
    }
  }
  city.roads.push(...data.roads)
  const network = bataraNetwork(city.rails[0], data)
  network.gates = data.gates.map((spec) => levelCrossing(network.rail, spec))
  return network
}

const paper = 0xfff6df,
  blue = 0x203952,
  iron = 0x363c41,
  orange = 0xf67c21

export function southernRail(network, kit) {
  const { mat, texture, quad, strip, bar, edges, along, tree, nearest, roads } = kit
  // Tile the sleepers and fasteners. Splitting long straight edges keeps the
  // static batches in the same visibility cells as their surrounding streets.
  mat(
    'railBed',
    texture(
      256,
      512,
      (c) => {
        c.fillStyle = '#645b54'
        c.fillRect(0, 0, 256, 512)
        let seed = 604
        const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
        for (let i = 0; i < 16000; i++) {
          c.fillStyle = ['#453e3a', '#93887b', '#57534c', '#81756b'][i % 4]
          c.fillRect(random() * 256, random() * 512, random() * 6, random() * 6)
        }
        for (let i = 0; i < 2; i++) {
          c.fillStyle = '#3b3430'
          c.fillRect(i * 128 + 39, 84, 45, 344)
          c.fillStyle = '#b1aca0'
          c.fillRect(i * 128 + 43, 89, 36, 334)
          for (const y of [162, 350]) {
            c.fillStyle = '#513a2c'
            c.fillRect(i * 128 + 47, y - 23, 30, 46)
            c.fillStyle = '#87847d'
            c.fillRect(i * 128 + 52, y - 19, 20, 38)
          }
        }
      },
      true,
    ),
  )
  edges(data.route, (x, z, a, b, l) => {
    for (let i = 0; i < l; i += 48) {
      const length = Math.min(l - i, 48)
      const pt = (d, s) => {
        const [u, v] = along(x, z, a, b, d, s)
        return [u, 0.026, v]
      }
      quad(
        'railBed',
        0xffffff,
        pt(i, 1.55),
        pt(i + length, 1.55),
        pt(i + length, -1.55),
        pt(i, -1.55),
        length / 1.4,
        1,
      )
      for (const side of [-0.565, 0.565]) {
        strip(x, z, a, b, i, side, length, 0.17, 0.037, 0x423632)
        strip(x, z, a, b, i, side, length, 0.077, 0.049, 0xcbcbc4)
      }
    }
  })
  for (const path of data.bridges)
    edges(path, (x, z, a, b, l) => {
      const p = (d, y, w) => {
        const [u, v] = along(x, z, a, b, d, w)
        return [u, y, v]
      }
      strip(x, z, a, b, 0, 0, l, 4.6, 0.018, 0x595857)
      for (const s of [-2.14, 2.14]) {
        bar(p(0, 1.16, s), p(l, 1.16, s), 0.078, iron)
        bar(p(0, 0.36, s), p(l, 0.36, s), 0.16, blue)
        for (let d = 0; d < l; d += 3) {
          bar(p(d, 0, s), p(d, 1.16, s), 0.086, iron)
          bar(p(d, 0.36, s), p(Math.min(d + 3, l), 1.16, s), 0.055, blue)
        }
      }
    })
  // Stop lines live in the road frame, even at oblique crossings.
  for (const { x, z, a, b, setback, width } of network.gates) {
    for (const sign of [-1, 1]) {
      strip(x, z, a, b, sign * (setback + 1.7), 0, 0.29, width - 0.3, 0.052, paper)
      const [u, v] = along(x, z, a, b, sign * setback, sign * (width / 2 + 0.42))
      kit.furniture.circle(u, v, 0.31, 3.65)
    }
  }
  // Keep marker posts and vegetation clear of all drivable streets.
  const streets = roads.filter((r) => r.z > 700)
  const number = (v) => Math.abs(Math.sin(v * 178.81))
  for (let d = network.cityEnd + 40; d < network.rail.length; d += 40) {
    const [x, z] = network.rail.at(d),
      [u, v] = network.rail.at(d + 1)
    if (network.stations.some((p) => Math.abs(p.s - d - trainLength / 2) < 45)) continue
    for (const s of [-1, 1]) {
      const [X, Z] = along(x, z, u - x, v - z, 0, s * (8 + 7 * Math.abs(Math.sin(d))))
      if (nearest(X, Z, streets).dist < 10) continue
      tree(X, Z, 6.5 + 3 * Math.sin(d * 0.13), 5)
      const [tx, tz] = along(x, z, u - x, v - z, 13, s * (22 + number(d) * 25))
      if (nearest(tx, tz, streets).dist < 13) continue
      tree(tx, tz, 6 + number(tz) * 7, 8)
      // Small stepped paddies and narrow raised bunds beside open sections.
      if (z < 2460 || Math.abs(z - 20100) < 360 || z > 26300) continue
      for (let row = 0; row < 3; row++) {
        const offset = s * (15 + row * 16)
        const colour = [0x829e45, 0xa7b950, 0xb0b875, 0x99b550][Math.floor(number(d + row) * 3.99)]
        strip(x, z, u - x, v - z, -19, offset, 38, 15.6, -0.029, colour, 'palaceGrass')
        strip(x, z, u - x, v - z, -19, offset + s * 7.8, 38, 0.45, -0.028, 0x70763d, 'palaceGrass')
      }
    }
  }
  for (const [i, station] of network.stations.slice(7).entries()) {
    const platform = platformAt(network.rail, station)
    hall(kit, platform, i)
    // Keep the side opposite each hall visually distinct from the paved concourse.
    for (let j = -6; j <= 6; j++) {
      const [x, z] = platform.at(25 + j * 8, (i === 2 ? 1 : -1) * (14 + number(j) * 6))
      if (nearest(x, z, streets).dist > 7) tree(x, z, 5 + number(j + i) * 5, 5)
    }
  }
}

function hall(kit, platform, i) {
  const { at, heading, station } = platform
  const side = i === 2 ? -1 : 1
  const offset = [13, 14, 13][i]
  const w = [19, 14, 29][i],
    depth = [9, 6, 6][i]
  // +z faces the train. Wonogiri's hall is east of the through track.
  const loc = (x, z) => at(trainLength / 2 + side * x, side * (offset - z))
  const a = Math.sin(heading) * side,
    b = Math.cos(heading) * side
  const { ground, face, block, sign, point, beam, solid } = stationKit(loc, a, b, kit)
  const { quad, tri, tree, flag } = kit
  const roof = [0xf3ccb4, 0xf6b683, 0xe6d1c5][i],
    trim = [0x405662, 0x41605b, 0x244872][i]
  const label = 'southStation' + i
  sign(label, station.name.toUpperCase(), '#f7f5ea', '#152d4d', 132)
  if (i === 0) {
    sign('railTickets', 'LOKET   •   TIKET', '#183657', '#ffffff', 121)
    sign('railLounge', 'RUANG TUNGGU', '#193957', '#ffffff', 116)
  }
  ground(0, 0, 65, offset * 2 - 3.4, 0.017, 0xe1dacf, 'pavers')
  ground(0, 0, w + 2, depth + 2, 0.023, 0xf2eade, 'pavers')
  for (const s of [-1, 1]) {
    // Two open passages between the street and both sets of platform steps.
    const x = s * 29.7
    ground(x, offset / 2, 2.3, offset + 1, 0.032, paper)
    ground(x, offset / 2, 0.22, offset + 1, 0.034, 0xf9be39)
    if (side < 0) ground(x, offset + 1.4, 2.3, 4, 0.042, 0xdac5a7)
    const room = (w - 7) / 2,
      mid = s * (3.5 + room / 2)
    block(mid, 0, 0, room, 3.95, depth, paper)
    solid(mid, 0, room, depth)
    for (const j of [-1, 1]) {
      const z = j * (depth / 2 + 0.025)
      face(mid, 0.04, z, room, 0.65, trim)
      face(mid, 0.69, z, 0.99 * room, 0.095, orange)
      const n = Math.max(1, Math.floor(room / 2.5))
      for (let k = 0; k < n; k++) {
        const u = mid - room / 2 + ((k + 0.5) * room) / n
        face(u, 1.05, z + 0.02 * j, 1.9, 1.61, blue)
        for (const dx of [-0.85, 0, 0.85]) block(u + dx, 1.05, z + 0.04 * j, 0.06, 1.63, 0.06, paper)
        block(u, 2.34, z + 0.06 * j, 1.82, 0.07, 0.07, paper)
      }
      if (s === -1) face(mid, 2.83, z + 0.08 * j, j * 3.33, 0.6, 0xffffff, 'railTickets')
    }
    // Benches leave a straight path down the centre of the waiting room.
    for (const z of [-1, 1]) {
      block(s * 2.86, 0.5, z, 0.63, 0.13, 1.94, 0xa66b40)
      block(s * 3.13, 0.6, z, 0.09, 0.58, 1.95, trim)
      for (const end of [-0.73, 0.73]) block(s * 2.86, 0, z + end, 0.44, 0.5, 0.09, iron)
    }
    kit.furniture.rectangle(...loc(s * 2.86, 0), a, b, 0.38, 2, 1.2)
    for (const x of [-w / 2, -3.32, 3.32, w / 2]) {
      const z = s * (depth / 2 + 0.88)
      block(x, 0, z, 0.22, 3.92, 0.22, trim)
      block(x, 0, z, 0.35, 0.76, 0.35, iron)
      solid(x, z, 0.34, 0.34)
      for (const dx of [-1, 1]) beam([x, 2.86, z], [x + dx, 3.78, z], 0.064, trim)
    }
    block(0, 2.96, s * (depth / 2 + 0.81), 4.2, 0.76, 0.14, blue)
    face(0, 3, s * (depth / 2 + 0.9), s * 4.1, 0.67, 0xffffff, 'railLounge')
    face(0, 4.14, s * (depth / 2 + 1.55), s * 6.35, 1.15, 0xffffff, label)
    block(0, 4.06, s * (depth / 2 + 1.47), 6.53, 1.29, 0.12, blue)
    const end = w / 2 + 1.56,
      ridge = end - depth * 0.45
    const corner = (k) => point(k * end, 4, s * (depth / 2 + 1.35))
    const top = (k) => point(k * ridge, 6.4, 0)
    quad('staTiles', roof, corner(-1), corner(1), top(1), top(-1), w / 3, 2)
    tri(
      'staTiles',
      roof,
      point(s * end, 4, -depth / 2 - 1.35),
      point(s * end, 4, depth / 2 + 1.35),
      top(s),
      [0, 0, 4, 0, 2, 2],
    )
    for (const k of [-1, 1]) kit.bar(corner(k), top(k), 0.092, trim)
    for (const x of [w / 2 + 4, 24]) tree(...loc(s * x, -1), 7.4, 5)
  }
  block(0, 3.85, 0, w + 3.2, 0.15, depth + 2.75, trim)
  block(0, 3.75, 0, w + 3.15, 0.1, depth + 2.68, paper)
  for (const s of [-1, 1]) {
    for (const x of [5, 8]) {
      const u = x * s,
        z = -depth / 2 - 3.1
      block(u, 0, z, 1.8, 0.41, 0.94, 0x756051)
      block(u, 0.41, z, 1.95, 0.13, 1.05, 0xe1d5c1)
      block(u, 0.54, z, 1.74, 0.47, 0.88, 0x658036)
      for (const j of [-0.68, -0.28, 0.12, 0.52])
        block(u + j, 0.92, z - 0.28, 0.16, 0.21, 0.16, j < 0 ? 0xd14d49 : 0xefba4d)
      solid(u, z, 1.92, 1.05)
    }
    for (const x of [w / 2 + 3, 24]) {
      beam([s * x, 0, -5], [s * x, 5.4, -5], 0.096, iron)
      block(s * x, 5.4, -5, 0.92, 0.11, 0.72, blue)
      kit.lamp(point(s * x, 5.29, -5), 'road')
      block(s * x, 5.31, -5, 0.78, 0.08, 0.61, 0xffebbe)
      kit.furniture.circle(...loc(s * x, -5), 0.13, 5.5)
    }
  }
  flag(...loc(w / 2 + 2, 2), a, b)
}

// Build each pair on first approach and hide distant pairs.
export function crossingVisuals(scene, gates) {
  const { box, rod } = modelling
  const red = new T.MeshBasicMaterial({ color: 0xff3321 }),
    off = new T.MeshBasicMaterial({ color: 0x511711 })
  const cache = new Map()
  function make() {
    const root = new T.Group()
    const sides = [-1, 1].map((sign) => {
      const post = new T.Group()
      root.add(post)
      box(post, orange, 0, 0.62, 0, 0.54, 1.24, 0.46)
      box(post, iron, 0, 1.23, 0, 0.58, 0.14, 0.51)
      rod(post, iron, [0, 0, 0], [0, 3.62, 0], 0.075)
      for (const k of [-1, 1]) {
        box(post, paper, 0, 3.19, 0, 1.63, 0.17, 0.08).rotation.z = k * 0.58
        box(post, iron, k * 0.23, 2.39, 0, 0.44, 0.44, 0.23, 0.1)
      }
      batchTransit(post)
      const arm = new T.Group()
      post.add(arm)
      arm.position.set(0, 1.07, 0.36)
      for (let j = 0; j < 12; j++)
        box(arm, j % 2 ? paper : 0xc92722, (j + 0.5) / 12, 0, 0, 1 / 12, 0.155, 0.11)
      batchTransit(arm)
      const bulbs = [-1, 1].map((k) => new T.Mesh(new T.SphereGeometry(0.155, 10, 6), off))
      bulbs.forEach((m, j) => {
        post.add(m)
        m.position.set(j ? 0.23 : -0.23, 2.39, 0.116)
      })
      return { post, sign, arm, bulbs }
    })
    scene.add(root)
    return { root, sides }
  }
  return (x, z, time) => {
    for (const gate of gates) {
      const { x: u, z: v, a, b, width, setback, amount, warning } = gate
      if (Math.hypot(x - u, z - v) > 205) {
        if (cache.has(gate)) cache.get(gate).root.visible = false
        continue
      }
      if (!cache.has(gate)) cache.set(gate, make())
      const { root, sides } = cache.get(gate)
      root.visible = true
      root.position.set(u, 0, v)
      root.rotation.y = Math.atan2(a, b)
      for (const { post, sign, arm, bulbs } of sides) {
        post.position.set(-sign * (width / 2 + 0.42), 0, sign * setback)
        post.rotation.y = sign < 0 ? Math.PI : 0
        arm.scale.x = width + 0.4
        arm.rotation.z = (1 - amount) * 1.48
        bulbs.forEach((m, j) => (m.material = warning && Math.floor(time * 2.5) % 2 === j ? red : off))
      }
    }
  }
}
