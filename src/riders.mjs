import * as T from 'three'

// The cylinder is built at unit length along Y. Its ends follow two joints.
export function link(parent, rod, color, radius) {
  const mesh = rod(parent, color, [0, 0, 0], [0, 1, 0], radius)
  const axis = new T.Vector3(0, 1, 0),
    delta = new T.Vector3()
  return (a, b) => {
    delta.subVectors(b, a)
    mesh.position.copy(a).lerp(b, 0.5)
    mesh.scale.y = delta.length() + radius * 0.58
    mesh.quaternion.setFromUnitVectors(axis, delta.normalize())
  }
}

// Solve each knee in the plane of the pedal. Shoes stay level on opposite cranks.
export function pedals(g, rider, parts, { box, rod }, z, hipY, hipZ) {
  const legs = []
  for (const s of [-1, 1]) {
    const crank = link(g, rod, 0xabb3aa, 0.015)
    const pedal = box(g, 0x252527, 0, 0, 0, 0.126, 0.026, 0.091)
    const shoe = box(rider, 0x3e3026, 0, 0, 0, 0.128, 0.085, 0.246, 0.032)
    const upper = link(rider, rod, 0x243140, 0.097)
    const lower = link(rider, rod, 0x28394c, 0.068)
    const hip = new T.Vector3(s * 0.116, hipY, hipZ)
    const ankle = new T.Vector3(),
      knee = new T.Vector3()
    const axle = new T.Vector3(s * 0.094, 0.334, z),
      pin = new T.Vector3()
    legs.push((phase) => {
      pin.set(axle.x, axle.y + s * 0.158 * Math.cos(phase), z - s * 0.158 * Math.sin(phase))
      pedal.position.copy(pin)
      pedal.position.x = s * 0.157
      crank(axle, pin)
      shoe.position.copy(pedal.position)
      shoe.position.y += 0.056
      ankle.copy(shoe.position)
      ankle.y += 0.049
      ankle.z += 0.056
      const dy = hip.y - ankle.y,
        dz = hip.z - ankle.z,
        length = Math.hypot(dy, dz)
      const bend = Math.sqrt(Math.max(0, 0.43 ** 2 - length ** 2 / 4)) / length
      knee.copy(hip).lerp(ankle, 0.5)
      knee.y += dz * bend
      knee.z -= dy * bend
      knee.x = s * 0.182
      upper(hip, knee)
      lower(knee, ankle)
    })
  }
  let phase = 0
  parts.pedal = (distance) => {
    phase = (phase + distance * 1.57) % (Math.PI * 2)
    for (const leg of legs) leg(phase)
    return Math.sin(phase)
  }
  parts.pedal(0)
}

// Lean from the waist, independently of the banking chassis. The arms reach
// from the moving shoulders to the actual rotating handlebar grips.
export function poseRider(rider, torso, head, parts, { rod, egg }, shirt, hipY, racing, bike) {
  const arms = [], axis = new T.Vector3(1,0,0)
  for (const s of [-1, 1]) {
    const upper = link(rider, rod, shirt, 0.081),
      lower = link(rider, rod, shirt, 0.063)
    const glove = egg(rider, 0x16181b, 0, 0, 0, 0.059, 0.061, 0.082)
    const shoulder = new T.Vector3(),
      elbow = new T.Vector3()
    arms.push(() => {
      shoulder.set(s * 0.179, 0.38, racing ? -0.065 : 0).applyMatrix4(torso.matrix)
      const grip = parts.grip
      const hand = grip ? glove.position.set(s * grip[0], grip[1], grip[2]).add(parts.sliders.position)
        : glove.position.set(s * 0.35, 1.041, -0.442)
      const fork = parts.fork ?? parts.bikeFork
      if (fork) {
        hand.sub(fork.position).applyQuaternion(fork.quaternion).add(fork.position)
      }
      if (grip) {
        hand.sub(parts.chassis.position).applyAxisAngle(axis,-parts.chassis.rotation.x)
      }
      elbow.copy(shoulder).lerp(hand, 0.52)
      elbow.y -= 0.109
      elbow.x += s * 0.054
      elbow.z += 0.117
      upper(shoulder, elbow)
      lower(elbow, hand)
    })
  }
  let lean = 0,
    pitch = 0,
    gaze = 0
  parts.pose = (dt, speed, turn, braking, cycle) => {
    const moving = Math.min(1, Math.abs(speed) / 4)
    const damp = 1 - Math.exp(-7 * dt)
    lean += ((turn * 0.17 + cycle * 0.046) * moving - lean) * damp
    pitch += ((braking ? 0.09 : -Math.min(0.19, Math.abs(speed) * 0.008)) * moving - pitch) * damp
    gaze += (turn * 0.4 - gaze) * (1 - Math.exp(-10 * dt))
    torso.rotation.set(pitch - (bike ? 0.17 : 0), 0, lean)
    torso.position.y = hipY + Math.abs(cycle) * 0.014 * moving
    head.rotation.set(-pitch * 0.65, gaze, -lean * 0.53)
    torso.updateMatrix()
    for (const arm of arms) arm()
  }
  parts.pose(0, 0, 0, false, 0)
}
