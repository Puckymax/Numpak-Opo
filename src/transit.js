import * as T from 'three'
import { modelling, vehicle } from './vehicles'
import { batch } from './motor'
import { coachPitch, track, trainMotion } from './transit-sim.mjs'

const { put, box, egg, rod, label, blob, windowMat } = modelling

function passenger(shirt, seated) {
  const g = new T.Group(),
    skin = 0xb7714a,
    hair = 0x251e21,
    jeans = 0x26394c
  const hip = seated ? 0.78 : 0.88
  egg(g, shirt, 0, hip + 0.235, 0, 0.208, 0.314, 0.134)
  egg(g, skin, 0, hip + 0.49, 0, 0.076, 0.13, 0.075)
  egg(g, skin, 0, hip + 0.611, -0.014, 0.118, 0.153, 0.132)
  egg(g, hair, 0, hip + 0.69, 0, 0.129, 0.111, 0.148)
  egg(g, hair, 0, hip + 0.617, 0.075, 0.132, 0.161, 0.087)
  egg(g, skin, 0, hip + 0.598, -0.141, 0.017, 0.024, 0.019)
  rod(g, 0x873b33, [-0.026, hip + 0.551, -0.136], [0.026, hip + 0.551, -0.136], 0.007)
  const wave = put(g, new T.Group(), 0.256, hip + 0.301, 0)
  for (const side of [-1, 1]) {
    const x = side * 0.112
    egg(g, hair, side * 0.047, hip + 0.632, -0.136, 0.013, 0.012, 0.009)
    const knee = [x, seated ? 0.77 : 0.47, seated ? -0.337 : -0.04]
    const ankle = [x, seated ? 0.467 : 0.096, seated ? -0.467 : 0]
    rod(g, jeans, [x, hip, 0], knee, 0.092)
    rod(g, jeans, knee, ankle, 0.068)
    egg(g, 0xe7d7b2, x, ankle[1] - 0.02, ankle[2] - 0.051, 0.067, 0.053, 0.132)
    const elbow = [side * 0.256, hip + 0.301, 0]
    rod(g, shirt, [side * 0.143, hip + 0.411, 0], elbow, 0.076)
    if (!seated && side === 1) {
      rod(wave, skin, [0, 0, 0], [0.087, 0.366, -0.08], 0.044)
      egg(wave, skin, 0.087, 0.392, -0.08, 0.054, 0.084, 0.033)
    } else {
      const hand = [
        side * (seated ? 0.124 : 0.227),
        hip + (seated ? 0.092 : -0.067),
        seated ? -0.246 : -0.075,
      ]
      rod(g, skin, elbow, hand, 0.047)
      egg(g, skin, ...hand, 0.053, 0.065, 0.056)
    }
  }
  rod(g, 0x724026, [-0.167, hip + 0.432, -0.079], [0.159, hip + 0.067, -0.135], 0.018)
  box(g, 0xbd7130, 0.133, hip + 0.125, -0.152, 0.183, 0.13, 0.072, 0.025)
  box(g, 0xfbc960, 0.133, hip + 0.128, -0.194, 0.039, 0.027, 0.015)
  batch(g)
  return { g, wave }
}

export function stands(scene, service, cab, soft) {
  const people = service.points.map((point, i) => {
    const shirt = [0x11786c, 0xc74a38, 0xffab21, 0x695cb0][i]
    const { g, wave } = passenger(shirt, false),
      seat = passenger(shirt, true).g
    const [x, z, a, b] = point.curb
    g.position.set(x, 0.025, z)
    g.rotation.y = Math.atan2(a, -b) + 0.44
    seat.position.set(0, 0, -0.477)
    cab.add(seat)
    scene.add(g)
    if (soft) for (const group of [seat, g]) group.traverse((o) => (o.castShadow = false))
    const marker = label(g, 'BECAK', 0, 2.03, 0, 1.13, 0.32, '#ffca29', '#1a2226')
    marker.castShadow = false
    return { point, g, wave, seat, marker }
  })
  const destination = label(scene, 'TURUN', 0, 0, 0, 2.6, 0.7, '#ffcc28', '#182128')
  destination.castShadow = false
  return (time, cam) => {
    destination.visible = Boolean(service.ride)
    if (service.ride) {
      const [x, z] = service.ride.finish
      destination.position.set(x, 3.38 + 0.09 * Math.sin(time * 3), z)
      destination.lookAt(cam.position)
    }
    for (const { point, g, wave, seat, marker } of people) {
      seat.visible = point === service.ride
      g.visible = !seat.visible && point.ready <= time && g.position.distanceTo(cam.position) < 95
      if (g.visible) {
        wave.rotation.z = 0.38 * Math.sin(time * 5)
        marker.lookAt(cam.position)
        marker.position.y = 2.05 + 0.058 * Math.sin(time * 3)
      }
    }
  }
}

export function becakTraffic(scene, traffic, soft) {
  for (const [i, X] of [-982, -766, -563, -328, -68, 168, 316, 592, 795].entries()) {
    const npc = vehicle(9)
    const { g, parts } = npc
    const cloth = [0x0c7576, 0x9b2032, 0x19517d][i % 3]
    g.traverse((o) => {
      if (soft) o.castShadow = false
      if (o.material?.color.getHex() === 0xc8202a) {
        o.material = o.material.clone()
        o.material.color.setHex(cloth)
      }
    })
    if (i % 2) {
      const seat = passenger(0xe6a743, true).g
      seat.position.z = -0.477
      parts.cab.add(seat)
      if (soft) seat.traverse((o) => (o.castShadow = false))
    }
    scene.add(g)
    traffic.push({ ...npc, X, half: 1.47, offset: -5.35, spd: 3.1 + (i % 4) * 0.36 })
  }
}

// Local -Z points towards Wonogiri. Each body rides on two independently aligned bogies.
function coach(index) {
  const g = new T.Group(),
    red = 0xb82022,
    cream = 0xe6e5da,
    iron = 0x252d33,
    amber = 0xff9524
  const cab = index !== 1
  box(g, iron, 0, 0.932, 0, 2.46, 0.34, 16.38, 0.08)
  box(g, cream, 0, 2.32, 0, 2.82, 2.64, 16.48, 0.22)
  box(g, 0xa3adb0, 0, 3.613, 0, 2.74, 0.39, 16.38, 0.192)
  box(g, red, 0, 1.36, 0, 2.855, 0.44, 16.42, 0.066)
  box(g, amber, 0, 1.67, 0, 2.861, 0.108, 16.38)
  box(g, 0x313739, 0, 0.634, 0, 1.97, 0.593, 6.4, 0.075)
  for (const side of [-1, 1]) {
    const x = side * 1.416
    box(g, red, x, 3.41, 0, 0.048, 0.172, 16.13)
    for (let j = -3; j <= 3; j++) {
      const z = j * 1.49
      box(g, iron, x, 2.554, z, 0.084, 1.075, 1.33, 0.039)
      box(g, windowMat, x * 1.035, 2.554, z, 0.042, 0.94, 1.213, 0.02)
      box(g, 0x79868d, x * 1.056, 2.82, z, 0.025, 0.036, 1.211)
      box(g, cream, x * 1.038, 2.54, z, 0.028, 0.96, 0.035)
    }
    for (const end of [-1, 1]) {
      const z = end * 5.981
      box(g, red, x, 2.171, z, 0.093, 2.22, 1.165, 0.039)
      box(g, windowMat, x * 1.041, 2.598, z, 0.046, 0.871, 0.795, 0.021)
      box(g, iron, x * 1.05, 2.18, z, 0.027, 2.157, 0.032)
      box(g, iron, x, 0.887, z, 0.278, 0.112, 1.26)
      for (const d of [-0.65, 0.65])
        rod(g, cream, [x * 1.045, 1.44, z + d], [x * 1.045, 2.39, z + d], 0.024)
      box(g, windowMat, x, 2.57, end * 7.343, 0.08, 1.05, 1.032, 0.035)
    }
    const sign = label(g, 'BATARA KRESNA', x * 1.02, 1.976, 0, 2.17, 0.37, '#163955')
    sign.rotation.y = (side * Math.PI) / 2
    box(g, 0x879093, 0, 3.913, side * 3.65, 1.95, 0.326, 2.76, 0.102)
    for (let j = -5; j <= 5; j++) box(g, iron, 0, 4.078, side * 3.65 + j * 0.207, 1.48, 0.024, 0.093)
    if (!cab || side !== (index === 0 ? -1 : 1)) {
      box(g, iron, 0, 2.1, side * 8.362, 1.91, 2.29, 0.284, 0.061)
      continue
    }
    const end = side * 8.24
    box(g, red, 0, 2.104, end, 2.771, 2.716, 0.21, 0.104)
    box(g, iron, 0, 2.677, end * 1.013, 2.629, 1.37, 0.123, 0.06)
    const signFront = label(
      g,
      index === 0 ? 'SOLO  ›  WONOGIRI' : 'BATARA KRESNA',
      0,
      3.145,
      end * 1.023,
      1.93,
      0.298,
      '#111616',
      '#ffbd4c',
    )
    if (side < 0) signFront.rotation.y = Math.PI
    box(g, amber, 0, 1.42, end * 1.018, 2.659, 0.143, 0.06)
    box(g, iron, 0, 0.756, end * 1.01, 2.74, 0.396, 0.245, 0.059)
    box(g, iron, 0, 0.9, end * 1.036, 0.384, 0.238, 0.562, 0.041)
    for (const d of [-1, 1]) {
      box(g, windowMat, d * 0.631, 2.532, end * 1.022, 1.179, 0.861, 0.046, 0.022)
      rod(g, iron, [d * 0.98, 2.106, end * 1.028], [d * 0.298, 2.49, end * 1.028], 0.022)
      box(g, iron, d * 0.94, 1.622, end * 1.019, 0.561, 0.231, 0.071, 0.034)
      for (const k of [-1, 1])
        egg(
          g,
          new T.MeshBasicMaterial({ color: index === 0 ? 0xfff2b1 : 0xff3221 }),
          d * 0.94 + 0.124 * k,
          1.622,
          end * 1.024,
          0.089,
          0.089,
          0.047,
        )
    }
  }
  batch(g)
  const shadow = put(g, new T.Mesh(new T.PlaneGeometry(5.25, 23), blob), 0, 0.076, 0)
  shadow.rotation.x = -Math.PI / 2
  const bogies = [-1, 1].map(() => {
    const bogie = new T.Group()
    for (const side of [-1, 1]) {
      box(bogie, iron, side * 0.878, 0.526, 0, 0.234, 0.335, 3.05, 0.074)
      for (const z of [-0.959, 0.959]) {
        rod(bogie, iron, [0, 0.407, z], [side * 0.72, 0.407, z], 0.376, 20)
        rod(bogie, 0x646768, [side * 0.915, 0.407, z], [side * 1.06, 0.407, z], 0.159)
      }
    }
    batch(bogie)
    return bogie
  })
  return { g, bogies }
}

export function bataraKresna(scene, points, crossings, soft) {
  const rail = track(points)
  const motion = trainMotion(rail, crossings, rail.project(112, 0).s)
  const coaches = [0, 1, 2].map(coach)
  for (const { g, bogies } of coaches)
    for (const obj of [g, ...bogies]) {
      scene.add(obj)
      if (soft) obj.traverse((o) => (o.castShadow = false))
    }
  function align(obj, [u, v], [x, z], cam) {
    obj.position.set((u + x) / 2, 0, (v + z) / 2)
    obj.rotation.y = Math.atan2(u - x, v - z)
    obj.visible = obj.position.distanceTo(cam.position) < 290
  }
  return {
    motion,
    position: () => rail.at(motion.front - 8.5),
    draw(cam) {
      coaches.forEach(({ g, bogies }, i) => {
        const s = motion.front - (i + 0.5) * coachPitch
        align(g, rail.at(s - 5.66), rail.at(s + 5.66), cam)
        bogies.forEach((b, k) => {
          const t = s + (2 * k - 1) * 5.66
          align(b, rail.at(t - 0.959), rail.at(t + 0.959), cam)
        })
      })
    },
  }
}
