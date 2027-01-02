import * as T from 'three'
import { batchTransit as batch, passengerShape, modelling } from './vehicles'
import { texture } from './world'
import { doorOffset } from './foot.mjs'
import { exchangePose } from './exchange.mjs'
import { trainLength } from './transit-sim.mjs'

const { put, rod, egg, label } = modelling
// The small seat cushions and fittings have bevels only a few cm wide.
function box(p, c, x, y, z, w, h, d, r) {
  return modelling.box(p, c, x, y, z, w, h, d, r, r && r < 0.07 ? 1 : 2)
}
const iron = 0x253746,
  ivory = 0xeee7cf,
  brass = 0xfeb43a,
  rail = 0xbcc8c9,
  teal = 0x106564,
  red = 0xba2225
const glass = new T.MeshBasicMaterial({
  color: 0x94cdda,
  transparent: true,
  depthWrite: false,
  opacity: 0.12,
})
const light = new T.MeshBasicMaterial({ color: 0xfff3d9 })
const sides = [-1, 1]
const group = (parent, x = 0, y = 0, z = 0) => put(parent, new T.Group(), x, y, z)
function pane(g, x, y, z, w, h, d) {
  box(g, glass, x, y, z, w, h, d).castShadow = false
}

// The wall is built around the openings so views through the glazing work both ways.
export function carriage(g, index) {
  const doors = []
  box(g, 0x596163, 0, 1.086, 0, 2.8, 0.072, 16.48)
  box(g, ivory, 0, 3.473, 0, 2.81, 0.14, 16.48)
  for (const side of sides) {
    const x = side * 1.376
    box(g, ivory, x, 3.278, 0, 0.104, 0.391, 16.48)
    box(g, ivory, x, 1.518, 0, 0.111, 0.87, 10.75)
    box(g, red, x, 1.365, 0, 0.134, 0.446, 10.75)
    box(g, brass, x, 1.666, 0, 0.143, 0.11, 10.75)
    pane(g, x, 2.515, 0, 0.01, 1.14, 10.53)
    for (const y of [1.963, 2.818, 3.066]) box(g, iron, x, y, 0, 0.129, 0.063, 10.73)
    for (let j = 0; j < 8; j++) box(g, iron, x, 2.522, (j - 3.5) * 1.49, 0.128, 1.137, 0.146)
    for (const end of sides) {
      box(g, ivory, x, 1.52, end * 7.42, 0.114, 0.87, 1.65)
      box(g, red, x, 1.367, end * 7.42, 0.139, 0.446, 1.65)
      box(g, brass, x, 1.666, end * 7.42, 0.144, 0.11, 1.65)
      pane(g, x, 2.53, end * 7.42, 0.01, 1.15, 1.65)
      for (const edge of [5.318, 6.634, 8.15]) box(g, iron, x, 2.142, end * edge, 0.13, 2.099, 0.167)
      for (const split of sides) {
        const door = group(g, side * 1.46, 0, end * doorOffset)
        box(door, red, 0, 1.592, 0, 0.06, 1.016, 0.586)
        box(door, red, 0, 3.065, 0, 0.06, 0.224, 0.586)
        pane(door, 0, 2.537, 0, 0.008, 0.87, 0.484)
        for (const k of sides) box(door, iron, 0, 2.54, k * 0.263, 0.063, 0.904, 0.064)
        box(door, iron, 0, 2.13, split * -0.281, 0.064, 2.06, 0.027)
        batch(door)
        door.userData.slidingDoor = true
        doors.push({ door, side, split, end })
      }
    }
    // Luggage racks, straps, light diffusers and grab rails.
    box(g, light, side * 0.549, 3.388, 0, 0.18, 0.046, 12.96)
    box(g, iron, side * 0.547, 3.418, 0, 0.226, 0.026, 12.98)
    for (const xx of [0.827, 1.067, 1.25])
      rod(g, rail, [side * xx, 2.91, -5.11], [side * xx, 2.91, 5.11], 0.026)
    rod(g, brass, [side * 0.508, 3.01, -5.06], [side * 0.508, 3.01, 5.06], 0.025)
    for (let j = -3; j <= 3; j++) {
      const z = j * 1.49
      rod(g, rail, [side * 0.51, 3, z], [side * 1.31, 3.28, z], 0.021)
      rod(g, iron, [side * 0.51, 3, z], [side * 0.51, 2.806, z], 0.018)
      for (const k of sides)
        rod(g, brass, [side * 0.51, 2.806, z], [side * 0.51, 2.68, z + k * 0.082], 0.015)
      rod(g, brass, [side * 0.51, 2.68, z - 0.082], [side * 0.51, 2.68, z + 0.082], 0.019)
      if ((j + index + side) % 4 === 0)
        box(g, j % 2 ? 0xb77953 : 0x246586, side * 1.08, 3.07, z, 0.425, 0.285, 0.652, 0.065)
      for (const x of [0.589, 1.065]) {
        const tint = (j + index) % 3 ? teal : 0x125461
        box(g, tint, side * x, 1.553, z, 0.461, 0.136, 0.526, 0.042)
        box(g, tint, side * x, 1.946, z + 0.257, 0.467, 0.886, 0.117, 0.052).rotation.x = 0.079
        box(g, ivory, side * x, 2.302, z + 0.278, 0.349, 0.184, 0.14, 0.038)
        box(g, 0xb17c49, side * x, 2.19, z + 0.337, 0.35, 0.037, 0.019)
      }
      box(g, iron, side * 0.84, 1.313, z, 0.632, 0.36, 0.26)
      box(g, iron, side * 0.36, 1.779, z + 0.041, 0.072, 0.07, 0.401, 0.024)
    }
    for (const end of sides)
      rod(g, brass, [side * 0.417, 1.12, end * 5.067], [side * 0.417, 3.41, end * 5.067], 0.033)
    // End partitions leave the two driver's compartments clear.
    const isCab = (index === 0 && side === -1) || (index === 2 && side === 1)
    const z = side * (isCab ? 6.583 : 8.131)
    box(g, ivory, 0, 2.236, z, 2.67, 2.29, 0.1)
    box(g, teal, 0, 2.085, z - side * 0.065, 0.962, 1.925, 0.045, 0.021)
    box(g, iron, 0, 2.391, z - side * 0.093, 0.642, 0.866, 0.028, 0.011)
    box(g, 0x425a61, 0, 2.401, z - side * 0.113, 0.541, 0.758, 0.018)
    box(g, rail, 0.381, 2.063, z - side * 0.133, 0.051, 0.234, 0.052)
    const sign = label(
      g,
      isCab ? 'KABIN MASINIS' : 'BATARA KRESNA',
      0,
      3.182,
      z - side * 0.103,
      1.45,
      0.243,
      '#172e36',
      '#ffcf64',
    )
    if (side > 0) sign.rotation.y = Math.PI
  }
  for (let j = -3; j <= 3; j++) {
    for (let k = -3; k <= 3; k++) box(g, 0x798181, 0, 3.397, j * 1.55 + k * 0.051, 0.44, 0.02, 0.022)
  }
  return (amount) => {
    for (const { door, side, split, end } of doors)
      door.position.z = end * doorOffset + split * (0.292 + (side > 0 ? amount * 0.58 : 0))
  }
}

export function cabFront(g, end) {
  box(g, red, 0, 1.375, end, 2.77, 1.27, 0.21, 0.065)
  box(g, red, 0, 3.266, end, 2.77, 0.422, 0.21, 0.063)
  box(g, iron, 0, 3.12, end, 2.63, 0.206, 0.255)
  for (const x of [-1.307, 0, 1.307]) box(g, iron, x, 2.5, end, 0.101, 1.074, 0.211)
  pane(g, 0, 2.491, end, 2.601, 1.034, 0.013)
}

export function instrumentPanel(g) {
  const face = texture(768, 256, () => {})
  const display = new T.MeshBasicMaterial({ map: face })
  const dash = group(g, 0, 1.915, -7.756)
  box(dash, 0x30414d, 0, -0.386, 0, 2.68, 0.774, 0.814, 0.084)
  box(dash, iron, 0, 0, 0, 2.72, 0.109, 0.88, 0.048)
  const pod = group(dash, -0.446, 0.247, -0.073)
  pod.rotation.x = -0.39
  box(pod, 0x10191e, 0, 0, 0, 1.095, 0.401, 0.152, 0.046)
  put(pod, new T.Mesh(new T.PlaneGeometry(1.012, 0.331), display), 0, 0, 0.079)
  for (let i = 0; i < 8; i++) {
    box(dash, 0x121d23, 0.209 + i * 0.123, 0.072, -0.106, 0.102, 0.061, 0.231, 0.015)
    box(
      dash,
      [0xffb73e, 0x36af86, 0xb12229][i % 3],
      0.209 + i * 0.123,
      0.11,
      -0.081,
      0.067,
      0.021,
      0.124,
    )
  }
  const lever = group(dash, 0.168, 0.059, 0.294)
  rod(lever, rail, [0, 0, 0], [0, 0.182, 0], 0.021)
  rod(lever, 0xce3b25, [-0.074, 0.186, 0], [0.074, 0.186, 0], 0.043)
  box(dash, 0x475461, 0.7, 0.08, 0.287, 0.55, 0.056, 0.219, 0.024)
  for (let k = 0; k < 5; k++) box(dash, ivory, 0.506 + k * 0.096, 0.127, 0.275, 0.046, 0.061, 0.077)
  box(g, iron, -0.518, 1.544, -6.94, 0.58, 0.179, 0.506, 0.08)
  box(g, iron, -0.518, 1.98, -6.747, 0.6, 0.904, 0.153, 0.075)
  batch(dash)
  let last = ''
  return (motion) => {
    lever.rotation.x = -motion.traction * 0.47
    const kph = Math.round(motion.speed * 3.6)
    const meters = Math.ceil(motion.remaining)
    const key = [kph, meters, motion.phase, motion.next?.name, motion.destination.name].join()
    if (last === key) return
    last = key
    const c = face.image.getContext('2d')
    c.fillStyle = '#0c2026'
    c.fillRect(0, 0, 768, 256)
    for (let i = 0; i <= 48; i++) {
      const a = 2.44 + i * 0.094
      c.fillStyle = i <= kph ? '#5ce1c0' : '#52636c'
      c.fillRect(141 + 108 * Math.cos(a), 138 + 108 * Math.sin(a), 8, 8)
    }
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'bold 88px Arial'
    c.fillText(kph, 144, 158)
    c.font = 'bold 26px Arial'
    c.fillText('KM/H', 144, 198)
    c.textAlign = 'left'
    c.fillStyle = '#ffcf51'
    c.font = 'bold 44px Arial'
    c.fillText((motion.next ?? motion.destination).name.toUpperCase(), 291, 76, 460)
    c.fillStyle = '#f6f6ed'
    c.font = 'bold 40px Arial'
    c.fillText(meters + ' m', 291, 141)
    c.fillStyle = '#62ead3'
    c.font = 'bold 33px Arial'
    c.fillText(motion.phase, 291, 209, 452)
    face.needsUpdate = true
  }
}

const shirts = [0x297a87, 0xd25c36, 0x7a4776, 0xc49038, 0x326651, 0x3d5982]
export function commuter(parent, colour, seated) {
  const body = group(parent)
  const skin = 0xbb7951,
    hair = 0x292327,
    jeans = 0x283344
  const hip = seated ? 0.57 : 0.89
  const torso = group(body, 0, hip, 0)
  passengerShape(torso, colour, 0, 0.238, 0, 0.202, 0.325, 0.14)
  rod(torso, skin, [0, 0.424, 0], [0, 0.585, -0.008], 0.078)
  passengerShape(torso, skin, 0, 0.647, -0.014, 0.125, 0.154, 0.131)
  passengerShape(torso, hair, 0, 0.73, 0, 0.133, 0.108, 0.152)
  passengerShape(torso, hair, 0, 0.65, 0.078, 0.127, 0.134, 0.091)
  rod(torso, 0x803e31, [-0.025, 0.577, -0.13], [0.025, 0.577, -0.13], 0.008)
  for (const s of sides) passengerShape(torso, hair, s * 0.05, 0.658, -0.135, 0.014, 0.012, 0.008)
  rod(torso, 0x60422e, [-0.148, 0.476, -0.059], [0.133, 0.076, -0.135], 0.018)
  box(torso, 0xbb8547, 0.135, 0.116, -0.144, 0.157, 0.137, 0.06, 0.021)
  batch(torso)
  const limbs = sides.map((s) => {
    const shoulder = group(body, s * 0.172, hip + 0.398, 0)
    rod(shoulder, colour, [0, 0, 0], [s * 0.064, -0.29, -0.035], 0.068)
    const elbow = group(shoulder, s * 0.064, -0.29, -0.035)
    rod(elbow, skin, [0, 0, 0], [-s * 0.035, -0.27, -0.088], 0.043)
    passengerShape(elbow, skin, -s * 0.035, -0.27, -0.088, 0.052, 0.066, 0.053)
    const leg = group(body, s * 0.105, hip, 0)
    rod(leg, jeans, [0, 0, 0], [0, -0.394, 0], 0.088)
    const knee = group(leg, 0, -0.394, 0)
    rod(knee, jeans, [0, 0, 0], [0, -0.41, 0], 0.066)
    passengerShape(knee, iron, 0, -0.433, -0.052, 0.078, 0.063, 0.137)
    return { leg, knee, shoulder, elbow, s }
  })
  function walk(phase, sit = Number(seated), moving = 1) {
    const sway = Math.sin(phase) * moving * (1 - sit)
    // The shins stay vertical as the hip lowers over the cushion.
    const bend = sit * 1.42
    const height = 0.496 + 0.394 * Math.cos(bend) + 0.018 * Math.abs(sway)
    torso.position.y = height
    torso.rotation.x = -0.24 * Math.sin(Math.PI * sit)
    for (const { leg, knee, shoulder, elbow, s } of limbs) {
      leg.position.y = height
      leg.rotation.x = bend + s * sway * 0.42
      knee.rotation.x = -bend - 0.34 * Math.max(0, s * Math.cos(phase)) * moving * (1 - sit)
      shoulder.position.y = height + 0.398
      shoulder.rotation.x = -s * sway * 0.32 + 0.15 * sit
      elbow.rotation.x = sit * 0.96
    }
  }
  walk(0, Number(seated), 0)
  return { body, walk }
}

export function exchangeActors(parent, mode, colours) {
  const actors = colours.map((colour, i) => {
    const actor = commuter(parent, colour, false)
    actor.body.name = mode + '-passenger-' + i
    return actor
  })
  return (index, stopped, time, terminal) => {
    for (const [i, actor] of actors.entries()) {
      const pose = exchangePose(mode, index, i, stopped, time, terminal)
      actor.body.visible = !!pose
      if (!pose) continue
      actor.body.position.set(pose.x, pose.y, pose.z)
      actor.body.rotation.y = pose.yaw
      actor.walk(pose.phase, pose.sit, pose.moving)
    }
  }
}

// Bake fixed seat occupants into the carriage's material batches.
export function bake(parent, child) {
  child.updateWorldMatrix(true, true)
  const local = parent.matrixWorld.clone().invert()
  const meshes = []
  child.traverse((o) => {
    if (o.isMesh) meshes.push(o)
  })
  for (const mesh of meshes) {
    const matrix = local.clone().multiply(mesh.matrixWorld)
    parent.add(mesh)
    matrix.decompose(mesh.position, mesh.quaternion, mesh.scale)
  }
  parent.remove(child)
}

export function passengers(g, index) {
  for (const [k, [side, row]] of [
    [-1, -2],
    [1, 0],
    [-1, 1],
    [1, 2],
    [-1, 3],
  ].entries()) {
    const fixed = commuter(g, shirts[(k + index) % 6], true)
    fixed.body.position.set(side * 1.05, 1.12, 1.49 * row)
    bake(g, fixed.body)
  }
  const exchange = exchangeActors(
    g,
    'rail',
    [0, 1].map((i) => shirts[(index * 2 + i) % shirts.length]),
  )
  return (motion) => {
    const station = motion.current ?? motion.next
    exchange(motion.stations.indexOf(station), !!motion.current, motion.dwell, !motion.next)
  }
}

export function stationBuildings(scene, platforms) {
  const stops = platforms.map(({ station: stop, at, heading }, i) => {
    const g = group(scene)
    const [x, z] = at(trainLength * 0.5, 0)
    g.position.set(x, 0, z)
    g.rotation.y = heading
    const kota = stop.name === 'Solo Kota' || !!stop.outline
    const deck = kota ? 0xbab6ac : 0xd2bb98
    const frame = kota ? 0x435058 : teal
    box(g, 0x665e52, 3.39, 0.487, 0, 3.62, 1, 52)
    box(g, deck, 3.39, 1.029, 0, 3.62, 0.17, 52)
    box(g, brass, 1.935, 1.122, 0, 0.305, 0.022, 51.99)
    for (let j = -25; j <= 25; j++) {
      box(g, iron, 1.568, 0.893, j, 0.046, 0.166, 0.49)
      box(g, 0x786659, 3.637, 1.119, j, 2.962, 0.011, 0.017)
    }
    for (const s of sides)
      for (let j = 0; j < 7; j++)
        box(g, deck, 3.42, (7 - j) * 0.075, s * (26.16 + j * 0.345), 3.24, (7 - j) * 0.15, 0.347)
    if(stop.outline){
      const hallSide = stop.name==='Wonogiri' ? -1 : 1
      const centre = hallSide*(stop.name==='Pasarnguter'?14:13)
      for(const sign of [-1,1]){
        const guest = commuter(g, shirts[(i+(sign+1))%6], true)
        guest.body.position.set(centre,.035,sign*2.74)
        guest.body.rotation.y = sign===1 ? 0 : Math.PI
        bake(g,guest.body)
      }
    }
    // An open-air section opposite the arch keeps the historic entrance visible.
    // The deck, stairs and door positions are unchanged.
    const open = stop.name === 'Sriwedari'
    for (const z of [-24, -17, -10, -3, 4, 11, 18, 25]) {
      if (open && (z === -17 || z === -10)) {
        box(g, frame, 4.49, 1.64, z, .147, 1.06, .152)
        box(g, brass, 4.49, 2.17, z, .19, .09, .19)
        continue
      }
      box(g, frame, 4.49, 2.901, z, 0.147, 3.58, 0.152)
      box(g, ivory, 4.49, 1.44, z, 0.346, 0.67, 0.346)
      for (const h of [1.82, 3.51, 4.42]) box(g, brass, 4.49, h, z, 0.204, 0.089, 0.204)
      rod(g, frame, [4.49, 3.531, z], [2.16, 4.897, z], 0.062)
      rod(g, frame, [4.49, 4.533, z], [1.81, 4.972, z], 0.087)
      box(g, light, 3.24, 4.655, z, 0.164, 0.063, 1.55)
    }
    const roofs = open ? [[-23, 6.34], [10, 32.34]] : [[0, 52.34]]
    for (const [z, length] of roofs) {
      box(g, kota ? 0xc8cbd0 : 0x863829, 3.53, 4.878, z, 3.73, 0.137, length).rotation.z = -0.139
      box(g, frame, 1.707, 5.032, z, 0.121, 0.327, length - .02)
      box(g, kota ? ivory : brass, 1.63, 4.94, z, 0.046, 0.051, length - .02)
    }
    if (kota) {
      // The through track uses a steel canopy and striped safety coping.
      for (let j = -26; j < 26; j++)
        box(g, j % 2 ? iron : brass, 1.702, 1.12, j + .5, .224, .024, .998)
      for (const x of [2.5, 3.4, 4.3])
        box(g, iron, x, 4.79 - (x-3.53)*.14, 0, .086, .09, 52)
    }
    for (const z of [-22.15, 0, 20]) {
      box(g, ivory, 4.85, 3.128, z, 0.136, 1.04, 5.21)
      const panel = label(g, stop.name.toUpperCase(), 4.76, 3.128, z, 5.075, 0.924, kota ? '#f4f3eb' : '#104740', kota ? '#182c4d' : '#fff5db')
      panel.rotation.y = -Math.PI / 2
      const number = label(g, kota ? '2' : '0' + (i + 1), 4.748, 2.416, z, 0.622, 0.357, '#eba72b', '#282721')
      number.rotation.y = -Math.PI / 2
      for (const h of [1.622, 2.047]) box(g, 0xa86c41, 4.14, h, z, h < 2 ? 0.5 : 0.072, 0.097, 2.73)
      for (const end of sides) {
        box(g, iron, 4.18, 1.365, z + end * 1.079, 0.42, 0.49, 0.078)
        rod(g, iron, [4.33, 1.54, z + end * 1.079], [4.14, 2.125, z + end * 1.079], 0.034)
      }
    }
    for (const z of [-15, 2, 19]) {
      if (open && z === -15) continue
      const sign = label(g, stop.name.toUpperCase(), 3.255, 4.11, z, 2.763, 0.56, '#0d3435', '#fff0c6')
      const back = sign.clone()
      back.rotation.y = Math.PI
      g.add(back)
      for (const s of sides) rod(g, iron, [3.255 + s, 4.36, z], [3.255 + s, 4.889, z], 0.023)
    }
    for (const [j, z] of [-19, -8, 6, 14, 23].entries()) {
      const waiting = commuter(g, shirts[(i + j) % 6], false)
      waiting.body.position.set(3.258, 1.123, z)
      waiting.body.rotation.y = Math.PI / 2
      bake(g, waiting.body)
    }
    batch(g)
    return g
  })
  return (cam) => {
    for (const stop of stops) stop.visible = stop.position.distanceTo(cam.position) < 235
  }
}
