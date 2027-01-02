import * as T from 'three'
import { modelling } from './vehicles'
import { batch } from './motor'
import { texture } from './world'
import { padPoint, actionTime } from './operator.mjs'

const { put, box, egg, label, blob } = modelling
const coal = 0x242c30,
  yellow = 0xffb50e,
  blue = 0x11537a,
  rim = 0x378abb
const group = (p, x = 0, y = 0, z = 0) => put(p, new T.Group(), x, y, z)
const flat = (p, mat, x, y, z, w, h) => {
  const plane = put(p, new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  return plane
}

function makeSite(scene, bucket) {
  const root = group(scene)
  // Separate seed so revisiting a site never changes world or NPC randomness.
  let seed = 811
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const map = texture(1024, 1024, (c) => {
    c.fillStyle = '#b0987c'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 48000; i++) {
      c.fillStyle = i % 2 ? '#473a321f' : '#fff1cb21'
      const r = rand()
      const x = rand() * 1024,
        y = rand() * 1024
      if (i < 1600) {
        const patch = c.createRadialGradient(x, y, 0, x, y, 6 + r * 35)
        patch.addColorStop(0, c.fillStyle)
        patch.addColorStop(1, '#b0987c00')
        c.fillStyle = patch
        c.fillRect(x - 42, y - 42, 84, 84)
      } else c.fillRect(x, y, 3 * r, 2 * r)
    }
    for (const x of [433, 548]) {
      c.fillStyle = '#493b3936'
      c.fillRect(x, 394, 42, 630)
      for (let y = 394; y < 1024; y += 9) c.fillRect(x - 1, y, 44, 4)
    }
    c.lineWidth = 5
    c.strokeStyle = '#ffefd57a'
    c.setLineDash([32, 16])
    c.strokeRect(36, 42, 952, 940)
  })
  flat(root, new T.MeshStandardMaterial({ map }), 0, 0.027, -1, 18, 16)
  const rails = group(root)
  for (const x of [-6.5, -3.25, 0, 3.25, 6.5]) {
    for (const s of [-1, 1]) {
      box(rails, coal, x + s * 1.21, 0.54, -8, 0.11, 1, 0.11)
      box(rails, coal, x + s * 1.21, 0.11, -8, 0.46, 0.17, 0.52)
      box(rails, yellow, x + s * 1.21, 1.09, -8, 0.13, 0.16, 0.13)
    }
    box(rails, coal, x, 0.72, -8, 3, 0.39, 0.13)
    for (let i = -4; i <= 4; i++)
      box(rails, yellow, x + i * 0.31, 0.72, -7.928, 0.16, 0.39, 0.02).rotation.z = -0.49
  }
  const safety = [0xf45311, 0xeeeade].map((color) => new T.MeshStandardMaterial({ color }))
  for (const x of [-8, 8])
    for (const z of [-6, -3, 0, 3, 6]) {
      box(rails, coal, x, 0.08, z, 0.49, 0.08, 0.49)
      for (let i = 0; i < 3; i++)
        put(
          rails,
          new T.Mesh(new T.CylinderGeometry(0.14 - 0.05 * i, 0.19 - 0.05 * i, 0.21, 12), safety[i % 2]),
          x,
          0.225 + i * 0.21,
          z,
        )
    }
  for (const x of [-1.29, 1.29]) box(rails, coal, x, 1.38, -7.84, 0.1, 2.65, 0.1)
  box(rails, yellow, 0, 2.22, -7.78, 3.65, 1.06, 0.14)
  label(rails, 'ZONA KERJA', 0, 2.22, -7.7, 3.5, 0.94, '#ffbf1d', '#202730')
  batch(rails)
  const pile = group(root),
    skip = group(root)
  flat(pile, blob, 0, 0.023, 0, 6.7, 6.7)
  flat(skip, blob, 0, 0.018, 0, 5.9, 5.9)
  const soil = new T.MeshStandardMaterial({ flatShading: true, roughness: 1 })
  const hill = group(pile)
  const stone = new T.DodecahedronGeometry(1)
  egg(hill, soil, 0, 0.04, 0, 2.16, 1.66, 2.02, new T.DodecahedronGeometry(1, 2))
  for (let i = 0; i < 172; i++) {
    const a = rand() * Math.PI * 2,
      r = rand() * 2.35,
      size = 0.07 + rand() * 0.23
    egg(
      hill,
      soil,
      r * Math.sin(a),
      Math.sqrt(Math.max(0, 1 - (r * r) / 4.23)) * 1.61 + 0.02,
      r * Math.cos(a),
      size,
      size * 0.67,
      size,
      stone,
    ).rotation.y = a
  }
  batch(hill)
  box(skip, coal, 0, 0.17, 0, 3.38, 0.24, 3.25)
  for (const s of [-1, 1]) {
    box(skip, blue, 0, 0.86, s * 1.58, 3.4, 1.39, 0.13)
    box(skip, blue, s * 1.63, 0.86, 0, 0.13, 1.39, 3.1)
    box(skip, rim, 0, 1.56, s * 1.58, 3.53, 0.13, 0.21)
    box(skip, rim, s * 1.63, 1.56, 0, 0.21, 0.13, 3.22)
    for (let i = -2; i <= 2; i++) {
      box(skip, rim, i * 0.75, 0.85, s * 1.67, 0.09, 1.35, 0.08)
      box(skip, rim, s * 1.72, 0.85, i * 0.75, 0.08, 1.35, 0.09)
      box(skip, yellow, i * 0.75, 0.41, s * 1.72, 0.12, 0.16, 0.025)
    }
  }
  batch(skip)
  const fill = group(skip, 0, 0.27)
  box(fill, soil, 0, 0.5, 0, 3.1, 1, 3)
  for (let i = 0; i < 50; i++)
    egg(fill, soil, rand() * 2.55 - 1.28, 1, rand() * 2.45 - 1.22, 0.26, 0.15, 0.26, stone)
  batch(fill)
  const load = egg(bucket, soil, 0, -0.58, 0.07, 0.61, 0.45, 0.53, stone)
  const stream = Array.from({ length: 27 }, () => egg(root, soil, 0, 0, 0, 0.1, 0.1, 0.1, stone))
  const accent = new T.MeshBasicMaterial()
  const marker = put(root, new T.Mesh(new T.RingGeometry(2.46, 2.57, 80), accent), 0, 0.08, 0)
  marker.rotation.x = -Math.PI / 2
  const arrow = put(root, new T.Mesh(new T.ConeGeometry(0.34, 0.55, 4), accent), 0, 0, 0)
  arrow.rotation.x = Math.PI
  return { root, skip, pile, soil, hill, fill, load, stream, marker, arrow, accent }
}

export function operatorView(scene, parts) {
  let site
  const { base, boom, stick, bucket } = parts
  const tip = new T.Vector3()
  return (c) => {
    if (!c) {
      if (!site) return
      site.root.visible = site.load.visible = false
      bucket.rotation.x = base.rotation.y = boom.rotation.x = stick.rotation.x = 0
      parts.hydraulics()
      return
    }
    site ??= makeSite(scene, bucket)
    const { root, skip, pile, soil, hill, fill, load, stream, marker, arrow, accent } = site
    const { job, full, motion } = c
    root.visible = true
    root.position.set(job.x, 0.005, job.z)
    const [px, pz] = padPoint(job.source),
      [bx, bz] = padPoint(job.bin)
    pile.position.set(px, 0.04, pz)
    skip.position.set(bx, 0.04, bz)
    soil.color.setHex([0xe1ae61, 0xa24a2b, 0x828386][job.id])
    const t = motion ? 1 - motion / actionTime : 0
    const pour = full ? T.MathUtils.smoothstep(t, 0.2, 0.79) : 0
    const scoop = full ? 1 - pour : T.MathUtils.smoothstep(t, 0.1, 0.95)
    base.rotation.y = c.yaw
    if (boom.rotation.x !== c.lift) {
      boom.rotation.x = c.lift
      stick.rotation.x = c.lift * -0.28
      parts.hydraulics()
    }
    bucket.rotation.x = full ? -0.55 * scoop + 1.54 * Math.sin(t * Math.PI) : -0.55 * scoop
    load.visible = scoop > 0.01
    load.scale.y = 0.45 * scoop
    hill.scale.y = 1 - (0.76 * (c.loads + scoop + pour)) / job.loads
    fill.visible = c.loads + pour > 0
    fill.scale.y = (1.16 * (c.loads + pour)) / job.loads
    const target = full ? skip : pile
    accent.color.setHex(full ? 0x35ffca : 0xffcf1b)
    marker.position.set(target.position.x, 0.078, target.position.z)
    arrow.position.set(target.position.x, 2.65 + 0.15 * Math.sin(c.time * 4), target.position.z)
    arrow.visible = !motion && Math.abs(c.yaw - (full ? job.bin : job.source)) > 0.28
    const pouring = full && t > 0.12 && t < 0.94
    if (pouring) root.worldToLocal(bucket.localToWorld(tip.set(0, -0.88, 0.41)))
    stream.forEach((rock, i) => {
      const f = (t - 0.12) * 1.22 - i * 0.022
      rock.visible = pouring && f > 0 && f < 0.42
      if (!rock.visible) return
      rock.position.copy(tip).lerp(skip.position, (f * f) / 0.177)
      rock.position.x += Math.cos(i * 13) * 0.38
      rock.position.z += Math.sin(i * 33) * 0.31
      rock.rotation.x = i + f * 8
    })
  }
}
