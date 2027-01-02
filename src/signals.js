import { junction, incoming, lane } from './junction.mjs'
import { linkCorridor, exitPath } from './corridor.mjs'
import * as T from 'three'
import { makeCrossing } from './crossings.mjs'

// Static hardware joins the street chunks. Only the LED lenses change colour.
export function signals(scene, junctions, mainAt, strip, bar) {
  const crossings = junctions.map((X, i) => makeCrossing(X, mainAt, i, X < -820 ? 12.6 : 10.3))
  const west = crossings.find((c) => c.X === 204)
  const east = crossings.find((c) => c.X === 345)
  const branch = (west.branch = junction(mainAt, true))
  const flow = linkCorridor(west, east)
  branch.flow = branch.right.flow = flow
  const exit = exitPath(mainAt, lane)
  const lenses = new T.InstancedMesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial(),
    crossings.length * 6 + 6,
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
        -3.25 * dir - 0.14 + (crossing.branch && dir < 0 ? 12 / a : 0),
        dir > 0 ? -3.5 : 1.55,
        0.28,
        dir > 0 ? 6.9 : 3.3,
        0.054,
        0xfffae7,
        'paint',
      )
      const pt = (s, y, d = 0) =>
        point(
          (2.6 + d) * dir - (crossing === east && dir > 0 ? 6 : 0),
          dir < 0 && s === 7.7 ? (crossing.X < -820 ? 12.6 : 10.3) : -s * dir,
          y,
        )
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
  // Three more aspects in the same LED batch. Paint and the cantilever
  // join the existing street chunks, including the striped pole base.
  const [x, z, a, b] = incoming(0)
  const pt = (d, s, y) => {
    const [u, v] = incoming(d, s)
    return [u, y, v]
  }
  for (let i = -4; i <= 4; i++) strip(x, z, a, b, -11.98, i * 0.85, 2.74, 0.46, 0.054, 0xf5efda, 'paint')
  strip(x, z, a, b, branch.path.stop, -1.94, 0.32, 3.66, 0.054, 0xfffae7, 'paint')
  // Left arrow and the dashed outside edge of the turn.
  strip(x, z, a, b, -21.7, -1.85, 3.5, 0.22, 0.054, 0xf5efda, 'paint')
  strip(x, z, a, b, -18.45, -2.34, 0.22, 1.19, 0.054, 0xf5efda, 'paint')
  for (const sign of [-1, 1]) {
    const [u, v] = incoming(-18.34, -3)
    strip(
      u,
      v,
      sign * a * 0.707 - b * 0.707,
      sign * b * 0.707 + a * 0.707,
      0,
      0,
      0.95,
      0.21,
      0.055,
      0xf5efda,
      'paint',
    )
  }
  for (let d = 5; d < branch.path.end; d += 2.45) {
    const [u, v, p, q] = branch.path.at(d)
    strip(u, v, p, q, 0, 1.83, 1.05, 0.108, 0.052, 0xebe5bf, 'paint')
  }
  const dark = 0x232b30
  bar(pt(-8.1, -5.5, 0), pt(-8.1, -5.5, 6.96), 0.15, dark)
  for (let i = 0; i < 5; i++)
    bar(pt(-8.1, -5.5, 0.25 + i * 0.4), pt(-8.1, -5.5, 0.45 + i * 0.4), 0.16, 0xf3ac22)
  bar(pt(-8.1, -5.5, 6.82), pt(-8.1, -1.36, 6.82), 0.12, dark)
  bar(pt(-8.1, -5.5, 5.4), pt(-8.1, -3.13, 6.82), 0.076, dark)
  bar(pt(-8.1, -1.85, 4.82), pt(-8.1, -1.85, 6.82), 0.54, dark)
  for (let j = 0; j < 3; j++) {
    const y = 5.19 + j * 0.57
    bar(pt(-8.56, -2.17, y + 0.26), pt(-8.56, -1.53, y + 0.26), 0.073, dark)
    obj.position.set(...pt(-8.66, -1.85, y))
    obj.rotation.y = Math.atan2(-a, -b)
    obj.scale.setScalar(0.215)
    obj.updateMatrix()
    lenses.setMatrixAt(slot++, obj.matrix)
  }
  // Southbound-facing head and a right arrow behind the rail stop line.
  const south = branch.right.at
  const pole = (d, s, y) => {
    const [u, v] = south(d, s)
    return [u, y, v]
  }
  const [sx, sz, sa, sb] = south(0)
  strip(sx, sz, sa, sb, branch.right.path.stop, 0, 0.34, 7.6, 0.054, 0xfffae7, 'paint')
  strip(sx, sz, sa, sb, -24, 1.35, 3.6, 0.23, 0.054, 0xfffae7, 'paint')
  strip(sx, sz, sa, sb, -20.6, 1.25, 0.23, 1.39, 0.054, 0xfffae7, 'paint')
  for (const k of [-1, 1]) {
    const [u, v] = south(-20.48, 2.7)
    strip(u, v, (sa * k + sb) * 0.707, (sb * k - sa) * 0.707, 0, 0, 1, 0.22, 0.055, 0xfffae7, 'paint')
  }
  for (let d = 9; d < branch.right.path.end; d += 2.4) {
    const [u, v, p, q] = branch.right.path.at(d)
    strip(u, v, p, q, 0, -1.68, 1.1, 0.11, 0.053, 0xf8edba, 'paint')
  }
  for (let d = 0; d < exit.length; d += 2.35) {
    const [u, v, p, q] = exit.at(d)
    strip(u, v, p, q, 0, 1.68, 1.05, 0.115, 0.053, 0xf8edba, 'paint')
  }
  bar(pole(-13, 4.8, 0), pole(-13, 4.8, 7), 0.15, dark)
  for (let j = 0; j < 5; j++)
    bar(pole(-13, 4.8, 0.25 + j * 0.4), pole(-13, 4.8, 0.45 + j * 0.4), 0.16, 0xf3ac22)
  bar(pole(-13, 4.8, 6.88), pole(-13, 0.7, 6.88), 0.12, dark)
  bar(pole(-13, 4.8, 5.5), pole(-13, 3.2, 6.88), 0.08, dark)
  bar(pole(-13, 1.35, 4.82), pole(-13, 1.35, 6.88), 0.54, dark)
  for (let j = 0; j < 3; j++) {
    const y = 5.19 + j * 0.57
    bar(pole(-13.46, 1.03, y + 0.26), pole(-13.46, 1.67, y + 0.26), 0.073, dark)
    obj.position.set(...pole(-13.56, 1.35, y))
    obj.rotation.y = Math.atan2(-sa, -sb)
    obj.scale.setScalar(0.215)
    obj.updateMatrix()
    lenses.setMatrixAt(slot++, obj.matrix)
  }
  scene.add(lenses)
  function update(dt, traffic, x, z, r) {
    flow.update(traffic)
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
    for (const [index, head] of [branch, branch.right].entries()) {
      if (head.displayed === head.light) continue
      head.displayed = head.light
      for (let j = 0; j < 3; j++)
        lenses.setColorAt(slot - 6 + index * 3 + j, color.set(j === head.light ? on[j] : off[j]))
      lenses.instanceColor.needsUpdate = true
    }
  }
  return { crossings, update, branch, exit, flow }
}
