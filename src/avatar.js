import * as T from 'three'
import { modelling } from './vehicles'
import { batch } from './motor'
import { link } from './riders.mjs'

const { box, egg, rod, put, blob } = modelling
const ochre = 0xffb326,
  ink = 0x192739,
  denim = 0x294358,
  skin = 0xb77550,
  cap = 0xb32c24,
  cream = 0xffefcd
const joint = (g, x, y, z) => put(g, new T.Group(), x, y, z)

export function traveller(scene) {
  const g = joint(scene, 0, 0, 0)
  const shade = put(g, new T.Mesh(new T.PlaneGeometry(1.37, 1.04), blob), 0, 0.015, 0)
  shade.rotation.x = -Math.PI / 2
  const torso = joint(g, 0, 0.91, 0)
  box(torso, ochre, 0, 0.266, 0, 0.405, 0.536, 0.283, 0.103)
  box(torso, ink, 0, 0.063, 0, 0.39, 0.076, 0.274, 0.032)
  box(torso, cream, 0, 0.276, -0.142, 0.018, 0.396, 0.011)
  egg(torso, ochre, 0, 0.468, 0.082, 0.23, 0.078, 0.167)
  rod(torso, skin, [0, 0.46, 0], [0, 0.615, -0.022], 0.085)
  for (const s of [-1, 1]) {
    box(torso, ink, s * 0.16, 0.356, -0.112, 0.054, 0.32, 0.039, 0.015).rotation.z = -s * 0.126
    rod(torso, ink, [s * 0.17, 0.45, -0.113], [s * 0.16, 0.46, 0.17], 0.03)
  }
  for (const s of [-1, 1]) {
    box(torso, ink, s * 0.101, 0.19, -0.142, 0.098, 0.012, 0.011).rotation.z = s * 0.31
    box(torso, cream, s * 0.174, 0.365, -0.138, 0.034, 0.04, 0.014)
  }
  batch(torso)
  const pack = joint(torso, 0, 0.26, 0.186)
  box(pack, 0x114c53, 0, 0.018, 0, 0.369, 0.457, 0.172, 0.068)
  box(pack, 0x197578, 0, -0.078, 0.087, 0.314, 0.182, 0.085, 0.032)
  box(pack, cream, 0, -0.028, 0.13, 0.268, 0.014, 0.008)
  box(pack, ochre, 0, 0.116, 0.092, 0.098, 0.069, 0.014, 0.006)
  for (const s of [-1, 1]) {
    box(pack, ink, 0.128 * s, 0.035, 0.094, 0.024, 0.149, 0.023)
    box(pack, cream, 0.128 * s, 0.012, 0.111, 0.036, 0.03, 0.019)
  }
  batch(pack)
  const head = joint(torso, 0, 0.66, -0.022)
  egg(head, skin, 0, 0.01, 0, 0.134, 0.165, 0.139)
  egg(head, 0x271e1b, 0, 0.035, 0.072, 0.14, 0.138, 0.104)
  egg(head, cap, 0, 0.119, 0.006, 0.157, 0.104, 0.171)
  egg(head, cap, 0, 0.093, -0.143, 0.143, 0.019, 0.129)
  box(head, cream, 0, 0.084, 0.167, 0.113, 0.026, 0.013)
  for (const s of [-1, 1]) {
    egg(head, skin, s * 0.131, 0.004, 0, 0.027, 0.043, 0.023)
    egg(head, ink, s * 0.052, 0.015, -0.128, 0.012, 0.017, 0.009)
    rod(head, ink, [s * 0.032, 0.054, -0.131], [s * 0.077, 0.052, -0.114], 0.007)
  }
  egg(head, skin, 0, -0.018, -0.131, 0.021, 0.024, 0.023)
  rod(head, 0x7a3627, [-0.026, -0.065, -0.129], [0.026, -0.065, -0.129], 0.007)
  batch(head)
  head.scale.set(0.91, 0.92, 0.91)
  const arms = []
  const limbs = [-1, 1].map((s) => {
    const shoulder = joint(torso, s * 0.21, 0.418, 0)
    arms.push(shoulder)
    rod(shoulder, ochre, [0, 0, 0], [s * 0.04, -0.282, 0], 0.078)
    egg(shoulder, ochre, 0, 0, 0, 0.079, 0.077, 0.079)
    const elbow = joint(shoulder, s * 0.04, -0.267, 0)
    rod(elbow, ochre, [0, 0, 0], [0, -0.235, 0], 0.058)
    rod(elbow, ink, [0, -0.225, 0], [0, -0.266, 0], 0.058)
    egg(elbow, skin, 0, -0.298, -0.01, 0.054, 0.085, 0.056)
    const hip = new T.Vector3(),
      knee = new T.Vector3(),
      ankle = new T.Vector3()
    const thigh = link(g, rod, denim, 0.095),
      shin = link(g, rod, ink, 0.073)
    const shoe = joint(g, 0, 0, 0)
    box(shoe, cap, 0, -0.03, -0.051, 0.147, 0.107, 0.264, 0.038)
    box(shoe, cream, 0, -0.077, -0.051, 0.155, 0.036, 0.274, 0.013)
    box(shoe, cream, 0, 0.002, -0.106, 0.112, 0.038, 0.041, 0.011)
    batch(shoe)
    const kneecap = joint(g, 0, 0, 0)
    egg(kneecap, denim, 0, 0, 0, 0.085, 0.088, 0.083)
    egg(elbow, ochre, 0, 0, 0, 0.07, 0.072, 0.071)
    egg(elbow, skin, -s * 0.043, -0.28, -0.043, 0.021, 0.046, 0.025)
    return (phase, moving, run, seated, transfer, idle) => {
      const swing = Math.cos(phase) * s * moving
      shoulder.rotation.x = seated
        ? 0.38
        : -swing * (0.52 + 0.33 * run) - 0.16 * run - 0.08 + idle * 0.039 + transfer * 0.36
      elbow.rotation.x = seated ? 0.99 : 0.26 + run * 0.89 + 0.13 * moving + transfer * 0.46
      hip.set(s * 0.095 + torso.position.x, torso.position.y, 0)
      if (seated) {
        knee.set(s * 0.132, 0.765, -0.365)
        ankle.set(s * 0.132, 0.493, -0.452)
      } else {
        // The supporting foot moves backwards while the other clears the ground.
        const lift = Math.max(0, -s * Math.sin(phase)) * moving
        ankle.set(
          s * 0.121,
          0.098 + lift * (0.116 + 0.19 * run) + (s === 1 ? 0.13 : 0) * transfer,
          -swing * (0.31 + 0.122 * run) - s * 0.126 * transfer,
        )
        const dz = ankle.z,
          dy = hip.y - ankle.y,
          len = Math.hypot(dy, dz)
        const bend = Math.sqrt(Math.max(0, 0.426 ** 2 - len ** 2 / 4)) / len
        knee.copy(hip).lerp(ankle, 0.5)
        knee.z -= dy * bend
        knee.y -= dz * bend
      }
      kneecap.position.copy(knee)
      shoe.rotation.x = seated ? 0 : -0.43 * Math.max(0, -s * Math.sin(phase)) * moving
      thigh(hip, knee)
      shin(knee, ankle)
      shoe.position.copy(ankle)
    }
  })
  let phase = 0,
    previous = 0,
    pace = 0
  function pose(speed, distance, time, seated = false, transfer = 0) {
    const dt = Math.max(0, time - previous)
    previous = time
    pace = seated ? 0 : pace + (speed - pace) * (1 - Math.exp(-dt * 12))
    speed = pace
    const moving = Math.min(1, speed / 1.6),
      run = Math.max(0, Math.min(1, (speed - 2) / 2.5))
    phase = (phase + (distance * Math.PI) / (0.76 + 0.58 * run)) % (2 * Math.PI)
    shade.visible = pack.visible = !seated
    torso.position.y = seated
      ? 0.797
      : 0.923 +
        Math.sin(time * 3) * 0.005 -
        moving * 0.029 -
        Math.cos(2 * phase) * moving * (0.026 + 0.022 * run)
    const idle = Math.sin(time * 1.68) * (1 - moving) * Number(!seated)
    torso.position.x = 0.023 * idle + Math.sin(phase) * moving * 0.021
    torso.position.y -= transfer * 0.146
    torso.rotation.set(
      seated ? -0.065 : -moving * 0.06 - run * 0.17 - transfer * 0.39,
      Math.cos(phase) * moving * 0.135,
      Math.sin(phase) * moving * 0.042,
    )
    head.rotation.x = -torso.rotation.x + 0.027 * moving * Math.cos(phase * 2) + 0.018 * idle
    head.rotation.y = -torso.rotation.y * 0.65 + idle * 0.14
    pack.rotation.x = 0.06 * run * Math.sin(phase * 2 - 0.46)
    pack.rotation.z = torso.rotation.z * -0.4
    pack.position.y = 0.26 + 0.016 * moving * Math.cos(2 * phase)
    for (const move of limbs) move(phase, moving, run, seated, transfer, idle)
  }
  g.visible = false
  return { g, pose, torso, head, pack, arms }
}
