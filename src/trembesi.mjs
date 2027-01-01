import * as T from 'three'

const tau = Math.PI * 2
function stream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// Keep all dimensions relative to the existing street envelope. No draws from
// the city's RNG, even when switching detail or generating a texture.
export function grow({ x, z, h, wide, rot }, limb, leaves) {
  const rnd = stream(Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663))
  const base = new T.Vector3(x, 0, z)
  const r = Math.min(0.39, h * 0.027)
  const fork = base.clone().setY(Math.max(3.65, h * (0.26 + 0.038 * rnd())))
  const knee = base.clone().setY(0.68)
  limb(base.clone().setY(-0.08), knee, r, 0.8 * r, 11)
  limb(knee, fork, 0.8 * r, 0.64 * r, 11)

  // Open lateral fans and a few taller leaders fill the umbrella's centre.
  function branch(p, angle, reach, rise, radius, depth) {
    const tip = p.clone().add(new T.Vector3(Math.cos(angle) * reach, rise, Math.sin(angle) * reach))
    if (depth < 2) {
      const bend = reach * (rnd() - 0.5) * 0.45
      const elbow = p.clone().lerp(tip, 0.48)
      elbow.x -= Math.sin(angle) * bend
      elbow.z += Math.cos(angle) * bend
      elbow.y += rise * (rnd() - 0.5) * 0.44
      limb(p, elbow, radius, radius * 0.82, depth ? 5 : 7)
      limb(elbow, tip, radius * 0.82, radius * 0.67, depth ? 5 : 7)
    } else limb(p, tip, radius, radius * 0.67, depth === 2 ? 4 : 3)
    if (depth === 3) {
      const space = wide - Math.hypot(tip.x - x, tip.z - z)
      const width = Math.min(space * 0.8, wide * (0.19 + 0.055 * rnd()))
      const height = Math.min(space * 0.6, h - tip.y, h * (0.105 + 0.049 * rnd()))
      leaves(tip, angle, width, height, rnd())
      return
    }
    for (const side of [-1, 1]) {
      const bend = side * (0.24 + 0.69 * rnd())
      branch(
        tip,
        angle + bend,
        reach * (0.63 + 0.1 * rnd()),
        rise * (0.58 + 0.16 * rnd()),
        radius * 0.59,
        depth + 1,
      )
    }
  }
  for (let i = 0; i < 8; i++) {
    const leader = i >= 6
    const angle = rot + (leader ? i * Math.PI + 1 : (i * tau) / 6) + 0.4 * rnd()
    branch(
      fork.clone().setY(fork.y - (leader ? 0 : 0.75 * rnd())),
      angle,
      wide * (leader ? 0.115 : 0.255 + 0.035 * rnd()),
      (h - fork.y) * (leader ? 0.32 : 0.18 + 0.105 * rnd()),
      r * (0.33 + 0.12 * rnd()),
      0,
    )
  }
}

function bark(texture) {
  const random = stream(907)
  return texture(
    256,
    512,
    (c) => {
      c.fillStyle = '#706054'
      c.fillRect(0, 0, 256, 512)
      for (let j = 0; j < 2600; j++) {
        let x = random() * 256,
          y = random() * 580 - 68
        c.strokeStyle = random() < 0.48 ? '#271e1980' : '#b7af8b66'
        c.lineWidth = 0.45 + random() ** 4 * 4
        c.beginPath()
        c.moveTo(x, y)
        for (let k = 0; k < 7; k++) c.lineTo((x += random() * 3 - 1.5), (y += random() * 9))
        c.stroke()
      }
    },
    true,
  )
}

// One indexed buffer per material and street section, not one mesh per twig.
class Batch {
  positions = []
  colors = []
  uvs = []
  indices = []
  vertex(p, u, v, color) {
    this.positions.push(p.x, p.y, p.z)
    this.uvs.push(u, v)
    this.colors.push(color.r, color.g, color.b)
  }
  face(a, b, c, d) {
    this.indices.push(a, b, c, a, c, d)
  }
  plane(center, across, up, tint) {
    const start = this.positions.length / 3
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ])
      this.vertex(
        center
          .clone()
          .addScaledVector(across, 2 * u - 1)
          .addScaledVector(up, 2 * v - 1),
        u,
        v,
        tint,
      )
    this.face(start, start + 1, start + 2, start + 3)
  }
  limb(p, q, r, s, n) {
    const axis = q.clone().sub(p).normalize()
    const a = new T.Vector3(0, 0, 1).cross(axis).normalize()
    const b = axis.clone().cross(a)
    const start = this.positions.length / 3
    const length = p.distanceTo(q)
    for (let i = 0; i <= n; i++) {
      const angle = (tau * i) / n
      const dir = a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b, Math.sin(angle))
      const color = new T.Color().setScalar(0.78 + 0.19 * Math.cos(5 * angle))
      this.vertex(
        p
          .clone()
          .addScaledVector(dir, r)
          .addScaledVector(axis, -r * 0.32),
        i / n,
        0,
        color,
      )
      this.vertex(
        q
          .clone()
          .addScaledVector(dir, s)
          .addScaledVector(axis, s * 0.4),
        i / n,
        length / 3,
        color,
      )
      const j = start + 2 * i
      if (i) this.face(j - 2, j, j + 1, j - 1)
    }
  }
  mesh(material, receive = false) {
    const g = new T.BufferGeometry()
    g.setIndex(this.indices)
    for (const [name, data, size] of [
      ['position', this.positions, 3],
      ['uv', this.uvs, 2],
      ['color', this.colors, 3],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, size))
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, material)
    mesh.castShadow = true
    mesh.receiveShadow = receive
    return mesh
  }
}

export function grove(scene, trees, mats, texture) {
  const wood = new T.MeshLambertMaterial({ map: bark(texture), vertexColors: true, side: T.DoubleSide })
  const sections = new Map()
  for (const t of trees) {
    const block = Math.floor(t.x / 40)
    if (!sections.has(block)) sections.set(block, [])
    sections.get(block).push(t)
  }
  const groups = []
  for (const [block, list] of sections) {
    const stems = new Batch(),
      crowns = new Batch(),
      far = new Batch()
    for (const t of list) {
      grow(t, stems.limb.bind(stems), (tip, angle, w, h, tone) => {
        const tint = new T.Color().setScalar(0.56 + 0.4 * tone)
        for (const tilt of [0.34, 1.13]) {
          const across = new T.Vector3(Math.cos(angle), 0, Math.sin(angle))
          const up = new T.Vector3(-across.z * Math.cos(tilt), Math.sin(tilt), across.x * Math.cos(tilt))
          crowns.plane(tip, across.multiplyScalar(w), up.multiplyScalar(h), tint)
          angle += 1.54
        }
      })
      for (const angle of [t.rot, t.rot + Math.PI / 2]) {
        far.plane(
          new T.Vector3(t.x, t.h / 2 - 0.1, t.z),
          new T.Vector3(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(t.wide),
          new T.Vector3(0, t.h / 2, 0),
          new T.Color(0xb2c5a3),
        )
      }
    }
    const trunk = stems.mesh(wood, true),
      crown = crowns.mesh(mats.canopy),
      distant = far.mesh(mats.trees)
    scene.add(trunk, crown, distant)
    groups.push({
      x: block * 40 + 20,
      z: list.reduce((sum, t) => sum + t.z, 0) / list.length,
      trunk,
      crown,
      distant,
      near: false,
    })
  }
  return (x, z) => {
    for (const g of groups) {
      const d2 = (x - g.x) ** 2 + (z - g.z) ** 2
      g.near = d2 < (g.near ? 100 : 90) ** 2
      g.trunk.visible = g.crown.visible = g.near
      g.distant.visible = !g.near && d2 < 345 ** 2
    }
  }
}
