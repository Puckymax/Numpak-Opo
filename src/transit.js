import { pasarCabs, pasarAxis, pasarPoint } from './pasar-layout.mjs'
import { parkedBecak } from './keraton-layout.mjs'
import { palacePoint, palaceAxis } from './map.mjs'
import { platformAt } from './foot.mjs'
import { carriage, cabFront, instrumentPanel, stationBuildings, passengers } from './railway'
import * as T from 'three'
import { batchTransit as batch, modelling, vehicle } from './vehicles'
import { coachPitch, trainMotion } from './transit-sim.mjs'

const { put, box, egg, rod, label, blob } = modelling

export function passenger(shirt, seated) {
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
      const [x, z] = service.current.finish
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

// The stationary cabs share a single mesh set. They are independent of the
// passenger service on Slamet Riyadi and have no active driver.
export function palaceCabs(scene, world, soft) {
  const { g, parts } = vehicle(9)
  g.remove(parts.rider)
  g.updateMatrixWorld(true)
  const parked = new T.Group()
  g.traverse((o) => {
    if (!o.isMesh) return
    const mesh = o.clone(false)
    o.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale)
    parked.add(mesh)
  })
  batch(parked)
  if (soft) parked.traverse((o) => (o.castShadow = false))
  const places = [
    ...parkedBecak.map(([x,z]) => [...palacePoint(x,z), ...palaceAxis, z < 0]),
    ...pasarCabs.map(([x,z]) => [...pasarPoint(x,z), ...pasarAxis, true]),
  ]
  const cabs = places.map(([u, v, a, b, reverse]) => {
    const cab = parked.clone()
    cab.position.set(u, 0.025, v)
    cab.rotation.y = Math.atan2(b, a) + (reverse ? Math.PI : 0)
    world.furniture.rectangle(u, v, a, b, 0.79, 1.55, 2.05)
    scene.add(cab)
    return cab
  })
  return (x, z) => {
    for (const g of cabs) g.visible = (g.position.x - x) ** 2 + (g.position.z - z) ** 2 < 86 ** 2
  }
}

// Local -Z points towards Wonogiri. Each body rides on two independently aligned bogies.
export function coach(index) {
  const g = new T.Group(),
    red = 0xb82022,
    iron = 0x252d33,
    amber = 0xff9524
  const cab = index !== 1
  box(g, iron, 0, 0.932, 0, 2.46, 0.34, 16.38, 0.08)
  const doors = carriage(g, index)
  const panel = index === 2 ? put(g, new T.Group(),0,0,0) : g
  if(index===2) panel.rotation.y=Math.PI
  const cabin = cab ? instrumentPanel(panel) : null
  const exchange = passengers(g, index)
  box(g, 0xa3adb0, 0, 3.613, 0, 2.74, 0.39, 16.38, 0.192)
  box(g, 0x313739, 0, 0.634, 0, 1.97, 0.593, 6.4, 0.075)
  for (const side of [-1, 1]) {
    const x = side * 1.416
    box(g, red, x, 3.41, 0, 0.048, 0.172, 16.13)
    for (const end of [-1, 1]) box(g, iron, x, 0.887, end * 5.98, 0.278, 0.112, 1.26)
    const sign = label(g, 'BATARA KRESNA', x * 1.024, 1.828, 0, 2.17, 0.25, '#163955')
    sign.rotation.y = (side * Math.PI) / 2
    box(g, 0x879093, 0, 3.913, side * 3.65, 1.95, 0.326, 2.76, 0.102)
    for (let j = -5; j <= 5; j++) box(g, iron, 0, 4.078, side * 3.65 + j * 0.207, 1.48, 0.024, 0.093)
    if (!cab || side !== (index === 0 ? -1 : 1)) {
      box(g, iron, 0, 2.1, side * 8.362, 1.91, 2.29, 0.284, 0.061)
      continue
    }
    const end = side * 8.24
    cabFront(g, end)
    const signFront = label(
      g,
      index === 0 ? 'SOLO  ›  WONOGIRI' : 'WONOGIRI  ›  SOLO',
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
  return { g, bogies, doors, exchange, cabin }
}

export function bataraKresna(scene, network, crossings, soft) {
  const {rail, stations, plans} = network
  const platforms = stations.map((station) => platformAt(rail, station))
  const motion = trainMotion(rail, crossings, rail.project(112, 0).s, plans.city, network)
  const showStations = stationBuildings(scene, platforms)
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
  function camera(cam, view, az, el, zoom) {
    const reverse = motion.direction < 0
    const coach = coaches[reverse ? 2 : 0].g
    const angle = coach.rotation.y
    if (view === 2) {
      // Road side view looks through the train towards the platform.
      const yaw = az - 1.12
      cam.position.set(Math.sin(yaw) * 10 * zoom, 3.6 + el * 5, Math.cos(yaw) * 10 * zoom - 3)
      cam.position.applyQuaternion(coach.quaternion).add(coach.position)
      cam.lookAt(new T.Vector3(0, 2.18, -3).applyQuaternion(coach.quaternion).add(coach.position))
    } else {
      const [x, y, z, yaw, pitch] = [
        [-0.427, 2.59, -6.891, cam.aspect < 1 ? 0.02 : -0.095, -0.339],
        [0, 2.597, 3.525, 0, -0.085],
        null,
        [-1.138, 2.486, -5.705, -1.433, -0.128],
        [-0.995, 2.401, -1.332, Math.PI * 0.398, -0.078],
      ][view]
      if (reverse && view === 0) {
        cam.position.set(-x,y,-z).applyQuaternion(coach.quaternion).add(coach.position)
        cam.rotation.set(pitch-el, angle+Math.PI+yaw+az, 0, 'YXZ')
        return
      }
      cam.position.set(x, y, z).applyQuaternion(coach.quaternion).add(coach.position)
      cam.rotation.set(pitch - el, angle + yaw + az, 0, 'YXZ')
    }
  }
  return {
    motion,
    cabins: coaches.map(({ g }) => g),
    platforms,
    onTrack: (x, z, r) => rail.project(x, z).distance < 1.5 + r,
    position: () => rail.at(motion.nose - motion.direction * coachPitch / 2),
    heading() {
      const [x, z] = this.position()
      const [u, v] = rail.at(motion.nose)
      return Math.atan2(x - u, z - v)
    },
    draw(cam, view, az, el, zoom) {
      coaches.forEach(({ g, bogies, doors, exchange, cabin }, i) => {
        const s = motion.front - (i + 0.5) * coachPitch
        align(g, rail.at(s - 5.66), rail.at(s + 5.66), cam)
        doors(motion.door)
        exchange(motion)
        cabin?.(motion)
        bogies.forEach((b, k) => {
          const t = s + (2 * k - 1) * 5.66
          align(b, rail.at(t - 0.959), rail.at(t + 0.959), cam)
        })
      })
      if (motion.role) {
        camera(cam, view, az, el, zoom)
        for (const { g, bogies } of coaches) for (const o of [g, ...bogies]) o.visible = true
      }
      showStations(cam)
    },
  }
}
