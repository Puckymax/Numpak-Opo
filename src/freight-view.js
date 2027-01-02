import * as T from 'three'
import { modelling, vehicle } from './vehicles'
import { batch } from './motor'
import { roadPose, loadTime, unloadTime } from './freight.mjs'
const { box, label, put, egg } = modelling
const teal = 0x10606a,
  cream = 0xe8e4d5,
  dark = 0x1d3544,
  gold = 0xffb51b
const group = (parent, x = 0, y = 0, z = 0) => put(parent, new T.Group(), x, y, z)
const ease = T.MathUtils.smoothstep

function depot(scene, finish) {
  const root = group(scene)
  const paint = group(root)
  for (const side of [-1, 1]) {
    box(paint, gold, side * 1.85, 0.067, 0, 0.13, 0.015, 10)
    for (const z of [-5, 5]) box(paint, gold, side * 1.45, 0.068, z, 0.94, 0.015, 0.13)
  }
  batch(paint)
  const shed = group(root)
  const facade = group(shed)
  box(facade, 0x89867f, 0, 0.041, 0, 10, 0.09, 9.8)
  box(facade, cream, 0, 2.65, -2.1, 9.3, 5.2, 5.6)
  box(facade, teal, 0, 5.32, -1.94, 9.7, 0.26, 6.42)
  box(facade, teal, 0, 0.52, 0.73, 9.35, 1.05, 0.19)
  for (const s of [-1, 1]) {
    const x = s * 2.22
    box(facade, dark, x, 1.9, 0.84, 3.94, 3.58, 0.1)
    for (let i = 0; i < 17; i++) box(facade, 0x81959b, x, 0.28 + i * 0.194, 0.92, 3.55, 0.169, 0.11)
    box(facade, gold, x, 0.21, 0.96, 3.63, 0.15, 0.16)
    for (const k of [-1, 1]) {
      box(facade, dark, x + 1.87 * k, 0.63, 1.35, 0.14, 1.16, 0.14)
      for (const y of [0.4, 0.85]) box(facade, gold, x + 1.87 * k, y, 1.35, 0.15, 0.21, 0.15)
    }
  }
  box(facade, dark, 0, 4.52, 0.79, 9.3, 1.23, 0.16)
  label(facade, finish ? 'DEPOT  •  TERIMA' : 'SOLO  KARGO', 0, 4.54, 0.885, 5.67, 1.02, '#1d3544', '#ffcf53')
  box(facade, teal, 0, 3.83, 1.51, 9.47, 0.15, 1.75)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3 - i; j++) {
      const x = -3.35 + 1.1 * j,
        y = 0.58 + 0.96 * i
      box(facade, 0xb77444, x, y, 2.53, 1.04, 0.94, 1.03, 0.04)
      box(facade, 0xffd695, x, y, 2.53, 0.14, 0.948, 1.04)
      box(facade, cream, x + 0.29, y + 0.18, 3.05, 0.28, 0.21, 0.02)
    }
  batch(facade)
  const marker = group(root, 0, 5.9, 0)
  const cone = put(
    marker,
    new T.Mesh(new T.ConeGeometry(0.54, 0.82, 4), new T.MeshBasicMaterial({ color: 0x73ffd1 })),
    0,
    0,
    0,
  )
  cone.rotation.x = Math.PI
  return { root, shed, marker, paint }
}
function makeLoader(parent) {
  const { g, parts } = vehicle(5)
  put(parent, g, -4.8, 0.08, 1)
  const heap = group(parent, -5.65, 0.1, -3.57)
  const rock = new T.DodecahedronGeometry(1)
  const soil = new T.MeshStandardMaterial({ flatShading: true })
  egg(heap, soil, 0, 0, 0, 1.72, 1.19, 1.55, new T.DodecahedronGeometry(1, 2))
  for (let i = 0; i < 36; i++)
    egg(heap, soil, 1.44 * Math.cos(i * 8), 0.38, 1.17 * Math.sin(i * 8), 0.32, 0.32, 0.32, rock)
  batch(heap)
  const load = egg(parts.bucket, soil, 0, -0.58, 0.07, 0.61, 0.45, 0.53, rock)
  const stream = Array.from({ length: 24 }, () => egg(parent, soil, 0, 0, 0, 0.13, 0.13, 0.13, rock))
  const tip = new T.Vector3()
  return (t, id) => {
    soil.color.setHex(id === 2 ? 0xe3b36c : 0x83858a)
    const dig = ease(t, 0.05, 0.22),
      pour = ease(t, 0.66, 0.85)
    parts.base.rotation.y = 0.25 - 1.78 * ease(t, 0.26, 0.62) + 0.45 * ease(t, 0.89, 1)
    parts.boom.rotation.x = 0.11 - 0.3 * ease(t, 0, 0.12) + 0.75 * ease(t, 0.18, 0.39)
    parts.stick.rotation.x = -0.28 * parts.boom.rotation.x
    parts.hydraulics()
    parts.bucket.rotation.x = -0.55 * dig + 1.69 * ease(t, 0.58, 0.74) - 1.14 * ease(t, 0.83, 0.96)
    load.visible = dig > 0 && pour < 1
    load.scale.y = 0.45 * dig * (1 - pour)
    heap.scale.y = 1 - 0.55 * dig
    parent.worldToLocal(parts.bucket.localToWorld(tip.set(0, -0.87, 0.46)))
    stream.forEach((o, i) => {
      const f = (t - 0.64 - i * 0.006) * 10
      o.visible = f >= 0 && f < 1
      if (o.visible)
        o.position.set(
          tip.x * (1 - f) + 0.23 * Math.sin(i * 7),
          tip.y + (1.57 - tip.y) * f * f,
          tip.z + 0.32 * Math.cos(i * 4),
        )
    })
  }
}

export function freightView(scene, vehicles) {
  let start, finish, loader, animateLoader, last
  function place(depot, job, meters, side) {
    const [x, z, a, b] = roadPose(job, meters)
    depot.root.position.set(x, 0, z)
    depot.root.rotation.y = Math.atan2(-a, -b)
    depot.shed.position.x = side * 8.08
    depot.shed.rotation.y = (-side * Math.PI) / 2
  }
  return (c) => {
    if (!c) {
      if (!last) return
      start.root.visible = finish.root.visible = false
      vehicles[last.truck].parts.cargo(0, 0)
      last = null
      return
    }
    const { job, phase, elapsed, meters } = c
    const loose = job.truck === 11
    if (last !== job) {
      start ??= depot(scene, false)
      finish ??= depot(scene, true)
      place(start, job, 0, job.id === 1 ? 1 : -1)
      place(finish, job, job.meters, -1)
      finish.paint.position.z = 3
      finish.paint.scale.z = 1.48
      loader ??= group(start.root)
      loader.visible = loose
      if (loose) animateLoader ??= makeLoader(loader)
      last = job
    }
    start.root.visible = meters < 220
    finish.root.visible = job.meters - meters < 220
    start.marker.visible = false
    finish.marker.visible = job.meters - meters > 6
    finish.marker.position.y = 5.9 + 0.4 * Math.sin(c.time * 3)
    const loading = phase === 'loading',
      unloading = phase === 'unloading'
    const t = loading ? elapsed / loadTime : phase === 'pickup' ? 0 : 1
    const u = unloading ? elapsed / unloadTime : 0
    if (loose && start.root.visible) animateLoader(t, job.id)
    const level = (loose ? ease(t, 0.68, 0.87) : ease(t, 0.2, 0.82)) * (1 - ease(u, 0.22, 0.84))
    const cycle = loose ? u : loading ? t : u
    const open = ease(cycle, 0, loose ? 0.47 : 0.21) * (1 - ease(cycle, 0.79, 1))
    vehicles[job.truck].parts.cargo(level, open, job.id, u)
  }
}
