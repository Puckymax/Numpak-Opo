import * as T from 'three'
import { makeCrossing } from './crossings.mjs'

// Static hardware joins the street chunks. Only the LED lenses change colour.
export function signals(scene, junctions, mainAt, strip, bar) {
  const crossings = junctions.map((X, i) => makeCrossing(X, mainAt, i, X < -820 ? 12.6 : 10.3))
  const lenses = new T.InstancedMesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial(),
    crossings.length * 6,
  )
  const obj = new T.Object3D(),
    color = new T.Color()
  const on = [0x39ff99, 0xffbd14, 0xff2519],
    off = [0x163630, 0x453517, 0x461b1b]
  let slot = 0
  for (const crossing of crossings) {
    const [x, z, a, b] = crossing.at(0, 0)
    const point = (d, s, y) => [x + a * d - b * s, y, z + b * d + a * s]
    for (let i = -7; i <= 7; i++) strip(x, z, a, b, -1.65, i * 0.9, 3.3, 0.49, 0.054, 0xf5efda, 'paint')
    for (const dir of [-1, 1]) {
      // The single contraflow lane runs beside the southern curb.
      strip(
        x,
        z,
        a,
        b,
        -3.25 * dir - 0.14,
        dir > 0 ? -3.5 : 1.55,
        0.28,
        dir > 0 ? 6.9 : 3.3,
        0.054,
        0xfffae7,
        'paint',
      )
      const pt = (s, y, d = 0) =>
        point((2.6 + d) * dir, dir < 0 && s === 7.7 ? (crossing.X < -820 ? 12.6 : 10.3) : -s * dir, y)
      const dark = 0x232b30,
        gold = 0xf4aa26
      const lane = dir > 0 ? 2.05 : 1.55
      bar(pt(7.7, 0), pt(7.7, 7.28), 0.144, dark)
      for (let j = 0; j < 5; j++) bar(pt(7.7, 0.32 + j * 0.38), pt(7.7, 0.51 + j * 0.38), 0.15, gold)
      bar(pt(7.7, 7.12), pt(lane - 0.52, 7.12), 0.109, dark)
      bar(pt(7.7, 5.48), pt(5.9, 7.12), 0.077, dark)
      bar(pt(lane, 4.92), pt(lane, 7.12), 0.59, dark)
      for (let j = 0; j < 3; j++) {
        const y = 5.35 + 0.614 * j
        bar(pt(lane - 0.35, y + 0.28, -0.51), pt(lane + 0.35, y + 0.28, -0.51), 0.082, dark)
        obj.position.set(...pt(lane, y, -0.61))
        obj.rotation.y = Math.atan2(-dir * a, -dir * b)
        obj.scale.setScalar(0.23)
        obj.updateMatrix()
        lenses.setMatrixAt(slot++, obj.matrix)
      }
    }
  }
  scene.add(lenses)
  function update(dt, traffic, x, z, r) {
    crossings.forEach((crossing, i) => {
      crossing.update(dt, traffic, x, z, r)
      if (crossing.displayed === crossing.light) return
      crossing.displayed = crossing.light
      for (let j = 0; j < 6; j++) {
        const k = j % 3
        lenses.setColorAt(i * 6 + j, color.set(k === crossing.light ? on[k] : off[k]))
      }
      lenses.instanceColor.needsUpdate = true
    })
  }
  return { crossings, update }
}
