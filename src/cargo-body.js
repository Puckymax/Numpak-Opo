import * as T from 'three'
import { batch } from './motor'

export function cargoBody(g, tipper, parts, { put, box, egg, label }) {
  const metal = 0xb4c1c6,
    dark = 0x1b2936,
    amber = 0xffbc26
  const group = (p, x, y, z) => put(p, new T.Group(), x, y, z)
  const bed = group(g, 0, 1.18, 3.62)
  const goods = group(bed, 0, 0.14, 0)
  const doors = []
  box(bed, dark, 0, 0, -2.5, 2.46, 0.17, 5)
  box(bed, tipper ? amber : metal, 0, tipper ? 0.73 : 1.25, -4.94, 2.4, tipper ? 1.4 : 2.45, 0.1)
  if (tipper) {
    const ochre = 0xc16918
    for (const s of [-1, 1]) {
      box(bed, ochre, s * 1.16, 0.7, -2.5, 0.12, 1.23, 4.96)
      for (let i = 0; i <= 6; i++) {
        const z = -0.12 - i * 0.79
        box(bed, amber, s * 1.231, 0.72, z, 0.09, 1.26, 0.13, 0.02)
        box(bed, 0xffefae, s * 1.28, 0.25, z, 0.02, 0.1, 0.12)
      }
      for (const y of [0.17, 1.31]) box(bed, amber, s * 1.18, y, -2.48, 0.22, 0.16, 5.03, 0.023)
    }
    box(bed, amber, 0, 1.75, -4.9, 2.41, 0.88, 0.14)
    box(bed, amber, 0, 2.2, -5.35, 2.46, 0.1, 1.02)
    const gate = group(bed, 0, 1.32, 0)
    box(gate, ochre, 0, -0.59, 0, 2.38, 1.19, 0.1)
    for (let i = -2; i <= 2; i++) box(gate, amber, i * 0.55, -0.6, 0.07, 0.13, 1.21, 0.09)
    for (const y of [-1.14, -0.03]) box(gate, amber, 0, y, 0.08, 2.43, 0.13, 0.1)
    label(gate, 'JAGA JARAK', 0, -0.62, 0.125, 1.68, 0.38, '#192530', '#ffca34')
    batch(gate)
    const rock = new T.DodecahedronGeometry(1)
    const fill = new T.MeshStandardMaterial({ flatShading: true, roughness: 1 })
    box(goods, fill, 0, 0.56, -2.5, 2.23, 1.14, 4.78)
    for (let i = 0; i < 86; i++) {
      const x = 0.87 * Math.sin(i * 17),
        z = -2.49 + 2.07 * Math.sin(i * 1.32)
      egg(
        goods,
        fill,
        x,
        1.17 + 0.19 * Math.cos(x * 2) * Math.cos(z * 0.55),
        z,
        0.29,
        0.19 + 0.06 * Math.sin(i),
        0.32,
        rock,
      )
    }
    // The cascade shares the bulk material and disappears with the job.
    const spill = group(g, 0, 0, 0)
    const heap = group(spill, 0, 0, 5.48)
    egg(heap, fill, 0, 0, 0, 1.72, 1.28, 1.49, new T.DodecahedronGeometry(1, 2))
    for (let i = 0; i < 65; i++) {
      const r = Math.sqrt(i / 65)
      egg(
        heap,
        fill,
        1.66 * r * Math.sin(i * 7),
        1.21 * Math.sqrt(1 - r * r),
        1.51 * r * Math.cos(i * 7),
        0.19,
        0.18,
        0.17,
        rock,
      )
    }
    batch(heap)
    const gravel = Array.from({ length: 55 }, () => egg(spill, fill, 0, 0, 0, 0.14, 0.15, 0.13, rock))
    parts.cargo = (level, open, id, unloading = 0) => {
      spill.visible = unloading > 0
      if (spill.visible) {
        const dumped = T.MathUtils.smoothstep(unloading, 0.25, 0.89)
        heap.visible = dumped > 0
        heap.scale.setScalar(Math.cbrt(dumped))
        gravel.forEach((o, i) => {
          const t = (unloading - 0.24 - i * 0.009) * 6.8
          o.visible = t >= 0 && t < 1
          if (o.visible) {
            o.position.set(
              0.94 * Math.sin(i * 12),
              1.52 + 0.36 * Math.sin(i * 5) ** 2 - 1.91 * t * t,
              3.82 + t * (1.36 + 0.42 * Math.cos(i)),
            )
            o.rotation.x = i + t * 9
          }
        })
      }
      goods.visible = level > 0
      goods.scale.y = unloading ? Math.sqrt(level) : level
      goods.scale.z = unloading ? Math.sqrt(level) : 1
      fill.color.setHex(id === 2 ? 0xe3b36c : 0x83858a)
      bed.rotation.x = open * 0.52
      gate.rotation.x = -open * 1.13
    }
  } else {
    const teal = 0x086a72
    box(bed, metal, 0, 2.52, -2.5, 2.49, 0.13, 5.1, 0.035)
    for (const s of [-1, 1]) {
      box(bed, 0xf3efe6, s * 1.18, 1.3, -2.51, 0.088, 2.41, 4.98)
      for (let i = 0; i <= 20; i++) box(bed, metal, s * 1.23, 1.29, -0.09 - i * 0.24, 0.02, 2.35, 0.025)
      for (const y of [0.23, 2.38]) box(bed, teal, s * 1.245, y, -2.5, 0.03, 0.14, 4.97)
      label(bed, 'SOLO KARGO', s * 1.26, 1.35, -2.49, 3.73, 0.78, '#07535b').rotation.y = (s * Math.PI) / 2
      const door = group(bed, s * 1.2, 0, 0.03)
      doors.push(door)
      box(door, teal, -s * 0.6, 1.29, 0, 1.18, 2.39, 0.09, 0.025)
      for (const x of [-0.22, -0.94]) box(door, metal, s * x, 1.29, 0.08, 0.05, 2.34, 0.06)
      for (const y of [0.32, 1.33, 2.25]) box(door, metal, -s * 0.13, y, 0.08, 0.26, 0.09, 0.06)
      box(door, amber, -s * 0.6, 0.24, 0.123, 1.1, 0.11, 0.02)
      label(door, s < 0 ? 'SOLO' : 'KARGO', -s * 0.6, 1.56, 0.122, 0.95, 0.32, '#043e49')
      batch(door)
    }
    // Slide rigid rows in one at a time on the tail lift. Reverse at delivery.
    const pallets = Array.from({ length: 4 }, (_, i) => {
      const row = group(goods, 0, 0, 0)
      box(row, 0x806449, 0, 0.04, 0, 2.13, 0.08, 1.13)
      for (const x of [-0.54, 0.54])
        for (let n = 0; n < 3; n++) {
          const y = 0.44 + n * 0.72
          box(row, (i + n) % 2 ? 0xb8814f : 0xd4a26e, x, y, 0, 1.04, 0.691, 1.13, 0.022)
          box(row, 0xf9d394, x, y, 0, 0.12, 0.706, 1.145)
          box(row, 0xfff4dd, x + 0.24, y + 0.07, 0.57, 0.22, 0.145, 0.01)
        }
      batch(row)
      return row
    })
    const lift = group(bed, 0, 0.08, 0)
    box(lift, dark, 0, 0, 1.45, 2.23, 0.1, 2.92)
    for (const side of [-1, 1]) box(lift, amber, side * 1.07, 0.054, 1.45, 0.075, 0.02, 2.9)
    batch(lift)
    parts.cargo = (level, open) => {
      lift.visible = open > 0
      lift.rotation.x = ((1 - open) * Math.PI) / 2
      lift.scale.z = open
      goods.visible = level > 0
      pallets.forEach((row, i) => {
        const t = level * 4 - i
        row.visible = t > 0
        row.position.z = T.MathUtils.lerp(2.15, -4.2 + i * 1.16, T.MathUtils.smoothstep(t, 0, 1))
      })
      doors.forEach((door, i) => (door.rotation.y = (i ? 1 : -1) * open * 1.91))
    }
  }
  batch(goods)
  batch(bed)
  parts.cargo(0, 0)
}
