import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// The regular camera keeps the detailed model. Three uses its own depth
// material for the sun, so these shapes write only to the shadow map.
const invisible = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: T.DoubleSide })
const box = (x, y, z, w, h, d) => new T.BoxGeometry(w, h, d).translate(x, y, z)
const wheel = (x, z, radius, width) =>
  new T.CylinderGeometry(radius, radius, width, 12).rotateZ(Math.PI / 2).translate(x, radius, z)
const sides = [-1, 1]

function replace(root, geometry) {
  root.traverse((part) => {
    if (part.isMesh && !part.parent.userData.slidingDoor) part.castShadow = false
  })
  const caster = new T.Mesh(geometry, invisible)
  caster.castShadow = true
  root.add(caster)
}

export function vehicleShadows(sport, cabins, traffic) {
  replace(sport, mergeGeometries([
    box(0, 0.37, 0, 1.86, 0.38, 3.88),
    box(0, 0.65, 0.47, 1.77, 0.21, 2.58),
    box(0, 1.11, 0.24, 1.38, 0.14, 1.7),
    box(0, 1.09, 1.75, 1.7, 0.04, 0.19),
    ...sides.flatMap((s) => sides.map((end) => wheel(s * 0.84, end * 1.27, 0.33, 0.24))),
  ]))

  // Leave the windows and doorways open. The moving doors and bogies
  // still cast their own shadows when opening or following a bend.
  const shell = [box(0, 1.055, 0, 2.78, 0.12, 16.46), box(0, 3.54, 0, 2.79, 0.25, 16.46)]
  for (const side of sides) {
    const x = side * 1.376
    shell.push(box(x, 3.28, 0, 0.1, 0.39, 16.46), box(x, 1.52, 0, 0.1, 0.87, 10.74))
    for (let j = 0; j < 8; j++) shell.push(box(x, 2.52, (j - 3.5) * 1.49, 0.12, 1.13, 0.14))
    for (const end of sides) shell.push(box(x, 1.52, end * 7.42, 0.11, 0.87, 1.63))
    shell.push(box(0, 1.52, side * 8.13, 2.66, 0.87, 0.1))
  }
  const coach = mergeGeometries(shell)
  for (const cabin of cabins) replace(cabin, coach)

  const cab = mergeGeometries([
    box(0, 0.42, -0.65, 1.09, 0.24, 0.86),
    box(0, 1.5, -0.64, 1.32, 0.08, 0.95),
    box(0, 0.97, -0.21, 1.08, 0.92, 0.1),
    box(0, 1.4, 0.55, 0.39, 0.69, 0.27),
    box(0, 1.77, 0.55, 0.23, 0.26, 0.23),
    ...sides.map((s) => wheel(s * 0.65, -0.6, 0.35, 0.055)),
    wheel(0, 1.19, 0.35, 0.055),
  ])
  // Body, rider and wheels share one shadow across all three traffic LODs.
  // Keep the actual car paint, lights and transparent parts in the colour pass.
  const car = mergeGeometries([
    box(0, .56, 0, 1.86, .78, 4.26),
    box(0, 1.16, .06, 1.65, .56, 2.45),
    ...sides.flatMap(s => sides.map(end => wheel(s*.86, end*1.34, .355, .18))),
  ])
  const bike = mergeGeometries([
    box(0, .62, .23, .39, .35, 1.04),
    box(0, .76, -.49, .41, .62, .24),
    box(0, 1.17, .05, .47, .75, .37),
    box(0, 1.67, -.066, .37, .39, .39),
    ...sides.map(end => wheel(0, end*.613, .3, .14)),
  ])
  for (const npc of traffic) {
    if (npc.parts?.cab) replace(npc.g, cab)
    else if (npc.lampKind === 'car') replace(npc.g, car)
    else if (npc.lampKind === 'bike') replace(npc.g, bike)
  }
}
