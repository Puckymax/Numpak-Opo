import * as T from 'three'
import { modelling, batchTransit } from './vehicles'
import { passenger } from './transit'

const { box, rod, label, put } = modelling
const ink = 0x172231,
  orange = 0xec5a1c,
  cream = 0xffedc3

function parcel() {
  const g = new T.Group()
  box(g, 0xc2884d, 0, 0, 0, 0.148, 0.148, 0.288, 0.01)
  box(g, 0xf3bd74, 0, 0, 0, 0.04, 0.151, 0.291)
  box(g, cream, 0.03, 0.076, 0.055, 0.067, 0.002, 0.086)
  for (const x of [0.008, 0.015, 0.026, 0.031, 0.04, 0.05]) box(g, ink, x, 0.078, 0.06, 0.003, 0.002, 0.033)
  box(g, ink, 0, 0.01, 0.146, 0.097, 0.042, 0.004)
  for (const y of [0, 0.016]) box(g, cream, 0, y, 0.149, 0.07, 0.006, 0.003)
  batchTransit(g)
  return g
}

function rack(g) {
  // Rear luggage plate, double rails, insulated box, reflective tape and buckles.
  box(g, ink, 0, 0.882, 0.644, 0.57, 0.052, 0.522, 0.016)
  box(g, orange, 0, 1.117, 0.64, 0.606, 0.44, 0.492, 0.038)
  box(g, ink, 0, 1.316, 0.64, 0.622, 0.045, 0.51, 0.016)
  box(g, 0xff832c, 0, 1.345, 0.64, 0.63, 0.045, 0.522, 0.016)
  box(g, ink, 0, 0.933, 0.64, 0.615, 0.057, 0.497, 0.015)
  for (const s of [-1, 1]) {
    rod(g, ink, [s * 0.131, 0.689, 0.49], [s * 0.223, 0.872, 0.817], 0.019)
    rod(g, ink, [s * 0.16, 0.81, 0.673], [s * 0.218, 0.864, 0.478], 0.016)
    box(g, cream, s * 0.304, 1, 0.64, 0.006, 0.032, 0.444)
    box(g, ink, s * 0.222, 1.123, 0.887, 0.034, 0.404, 0.014)
    box(g, 0xa1a9af, s * 0.222, 1.219, 0.9, 0.05, 0.059, 0.014, 0.006)
    box(g, ink, s * 0.222, 1.22, 0.91, 0.032, 0.028, 0.01)
    box(g, 0xff3927, s * 0.15, 0.946, 0.892, 0.16, 0.032, 0.008)
    for (const z of [0.428, 0.854]) box(g, ink, s * 0.3, 1.116, z, 0.012, 0.397, 0.028)
  }
  box(g, cream, 0, 1.001, 0.887, 0.398, 0.028, 0.011)
  batchTransit(g)
  for (const s of [-1, 1]) {
    const logo = label(g, 'KILAT', s * 0.308, 1.148, 0.64, 0.34, 0.122, '#182639', '#ffda74')
    logo.rotation.y = (s * Math.PI) / 2
    logo.castShadow = false
  }
  label(g, 'KURIR', 0, 1.154, 0.889, 0.351, 0.136, '#182639', '#ffda74').castShadow = false
}

// Reuse the NPC meshes and update placement only when the destination changes.
export function courierView(scene, rider, world, ride, soft) {
  const cargo = put(rider, new T.Group(), 0, 0, 0)
  rack(cargo)
  const sample = parcel()
  const boxes = Array.from({ length: 3 }, () => {
    const g = put(cargo, sample.clone(), 0, 1.445, 0.64)
    box(g, ink, 0, 0, -0.06, 0.153, 0.155, 0.019)
    return g
  })
  const { g: customer, wave } = passenger(0xe85e20, false)
  const stack = put(customer, new T.Group(), -0.45, 0, 0)
  for (let i = 0; i < 3; i++) put(stack, sample.clone(), 0, 0.12 + 0.237 * i, 0).scale.set(2, 1.6, 1.15)
  scene.add(customer)
  if (soft) for (const group of [cargo, customer]) group.traverse((o) => (o.castShadow = false))
  let last,
    placed = false
  return (time, cam) => {
    const job = ride.current
    cargo.visible = !!job
    if (!job) {
      last = null
      customer.visible = false
      return
    }
    const stop = job.stops[ride.index]
    if (stop !== last) {
      last = stop
      const remaining = ride.onboard ? job.drops.length - ride.index + 1 : 0
      boxes.forEach((box, i) => {
        box.visible = i < remaining
        box.position.x = (i - (remaining - 1) / 2) * 0.178
      })
      stack.visible = !ride.onboard
      stack.children.forEach((box, i) => (box.visible = i < job.drops.length))
      placed = false
      for (const dx of [-3, 3, -1, 1, -5, 5, -7, 7]) {
        const [x, z, a, b] = world.mainAt(stop.X + dx, -7.95)
        if (world.blocked(x, z, 0.55) || world.furniture.blocked(x, z, 0.55)) continue
        placed = true
        customer.position.set(x, 0.035, z)
        customer.rotation.y = Math.atan2(b, -a) + 0.35
        break
      }
    }
    customer.visible = placed && customer.position.distanceTo(cam.position) < 95
    if (customer.visible) wave.rotation.z = 0.34 * Math.sin(time * 4)
  }
}
