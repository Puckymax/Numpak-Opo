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
    parts.cargo = (level, open, id) => {
      goods.visible = level > 0
      goods.scale.y = level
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
    for (const x of [-0.54, 0.54])
      for (let i = 0; i < 4; i++)
        for (let n = 0; n < 3; n++) {
          const z = -4.2 + i * 1.16,
            y = 0.37 + n * 0.74
          box(goods, (i + n) % 2 ? 0xb8814f : 0xd4a26e, x, y, z, 1.04, 0.72, 1.13, 0.022)
          box(goods, 0xf9d394, x, y, z, 0.12, 0.728, 1.145)
          box(goods, 0xfff4dd, x + 0.24, y + 0.07, z + 0.57, 0.22, 0.145, 0.01)
        }
    parts.cargo = (level, open) => {
      goods.visible = level > 0
      goods.scale.z = level
      goods.position.z = -4.83 * (1 - level)
      doors.forEach((door, i) => (door.rotation.y = (i ? 1 : -1) * open * 1.91))
    }
  }
  batch(goods)
  batch(bed)
  parts.cargo(0, 0)
}
