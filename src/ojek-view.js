import * as T from 'three'
import { batchTransit, modelling } from './vehicles'

const { rod, box, egg, label } = modelling

// Two poses share the same helmet, jacket and backpack. Local forward is -Z.
function passenger(seated, soft) {
  const g = new T.Group()
  const ink = 0x19263b,
    jacket = 0xe66634,
    cream = 0xffedcb,
    jeans = 0x344766,
    mint = 0x14ad95
  const hip = seated ? 0.948 : 0.88
  egg(g, jacket, 0, hip + 0.226, 0, 0.226, 0.33, 0.16).rotation.x = -0.13
  egg(g, ink, 0, hip + 0.47, -0.036, 0.096, 0.12, 0.09)
  egg(g, cream, 0, hip + 0.64, -0.056, 0.176, 0.198, 0.187)
  egg(g, ink, 0, hip + 0.644, -0.135, 0.178, 0.12, 0.158)
  box(g, mint, 0, hip + 0.636, 0.123, 0.124, 0.046, 0.022, 0.01)
  box(g, ink, 0, hip + 0.212, 0.184, 0.367, 0.416, 0.19, 0.075).rotation.x = -0.13
  box(g, mint, 0, hip + 0.163, 0.268, 0.295, 0.216, 0.081, 0.04)
  box(g, cream, 0, hip + 0.222, 0.309, 0.25, 0.017, 0.009)
  for (const s of [-1, 1]) {
    egg(g, mint, s * 0.168, hip + 0.628, -0.048, 0.018, 0.056, 0.048)
    const shoulder = [s * 0.18, hip + 0.375, 0]
    const elbow = [s * 0.277, hip + 0.145, -0.06]
    const hand = seated ? [s * 0.245, hip + 0.135, -0.364] : [s * 0.15, hip + 0.236, -0.294]
    rod(g, jacket, shoulder, elbow, 0.073)
    rod(g, jacket, elbow, hand, 0.059)
    egg(g, jacket, ...elbow, 0.076, 0.075, 0.075)
    egg(g, ink, ...hand, 0.058, 0.055, 0.077)
    rod(g, ink, [s * 0.12, hip + 0.429, 0.16], [s * 0.141, hip + 0.417, -0.108], 0.033)
    rod(g, ink, [s * 0.141, hip + 0.417, -0.108], [s * 0.192, hip + 0.132, -0.08], 0.028)
    const knee = seated ? [s * 0.29, 0.695, -0.279] : [s * 0.126, 0.47, -0.02]
    const foot = seated ? [s * 0.284, 0.344, -0.068] : [s * 0.135, 0.08, 0.014]
    rod(g, jeans, [s * 0.115, hip, 0.021], knee, 0.1)
    egg(g, jeans, ...knee, 0.102, 0.1, 0.1)
    rod(g, jeans, knee, foot, 0.075)
    box(g, ink, foot[0], foot[1], foot[2] - 0.055, 0.155, 0.131, 0.264, 0.048)
    box(g, cream, foot[0], foot[1] - 0.059, foot[2] - 0.055, 0.16, 0.037, 0.268, 0.016)
  }
  if (!seated) box(g, ink, 0, hip + 0.263, -0.31, 0.19, 0.13, 0.024, 0.012)
  batchTransit(g)
  if (soft) g.traverse((o) => (o.castShadow = false))
  g.visible = false
  return g
}

export function ojekView(scene, rider, mainAt, ride, soft) {
  const pillion = passenger(true, soft),
    waiting = passenger(false, soft)
  pillion.position.z = 0.52
  rider.add(pillion)
  scene.add(waiting)
  return () => {
    const job = ride.current
    pillion.visible = ride.onboard
    waiting.visible = false
    if (!job) return
    if (!ride.onboard) {
      const [u, v, a, b] = mainAt(job.X - 3, -7.8)
      waiting.position.set(u, 0.04, v)
      waiting.rotation.y = Math.atan2(b, -a) + 0.4
      waiting.visible = true
    }
  }
}

// Both motor jobs use the same pickup/drop colours and road marker.
export function orderMarker(scene, ojek, courier) {
  const signs = ['JEMPUT', 'TURUN', 'AMBIL', 'ANTAR'].map((text, i) => {
    const sign = label(scene, text, 0, 0, 0, 2.4, 0.6, i % 2 ? '#ffcc28' : '#4fdfcf', '#112b36')
    sign.castShadow = false
    return sign
  })
  const ring = new T.Mesh(
    new T.RingGeometry(1.72, 1.88, 48),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.87, depthWrite: false }),
  )
  ring.rotation.x = -Math.PI / 2
  scene.add(ring)
  let sign
  return (time, cam) => {
    if (sign) sign.visible = false
    ring.visible = !!(ojek.current || courier.current)
    if (!ring.visible) return
    const delivery = courier.current
    const loaded = delivery ? courier.onboard : ojek.onboard
    const [x, z] = delivery
      ? delivery.stops[courier.index].at
      : loaded
        ? ojek.current.finish
        : ojek.current.start
    sign = signs[(delivery ? 2 : 0) + Number(loaded)]
    sign.visible = true
    sign.position.set(x, 2.45 + Math.sin(time * 3) * 0.08, z)
    sign.lookAt(cam.position)
    ring.position.set(x, 0.089, z)
    ring.material.color.setHex(loaded ? 0xffcc28 : 0x4fdfcf)
  }
}
