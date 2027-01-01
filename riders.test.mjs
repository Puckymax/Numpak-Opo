import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { pedals, poseRider } from './src/riders.mjs'

const make = (parent) => {
  const mesh = new Group()
  parent.add(mesh)
  return mesh
}
const tools = { rod: make, box: make, egg: make }
for (const [name, z, y, hipZ] of [
  ['Sepeda', 0, 0.995, 0.102],
  ['Becak Solo', 0.548, 1.092, 0.79],
]) {
  test(name + ' pedals stay opposite, track distance and reverse', () => {
    const frame = new Group(),
      rider = new Group(),
      parts = {}
    pedals(frame, rider, parts, tools, z, y, hipZ)
    const [, left, , right] = frame.children
    const start = left.position.clone()
    parts.pedal(1)
    assert.ok(left.position.distanceTo(start) > 0.2)
    assert.ok(Math.abs(left.position.y + right.position.y - 0.668) < 1e-6)
    assert.ok(Math.abs(left.position.z + right.position.z - 2 * z) < 1e-6)
    assert.ok(rider.children[0].position.z === left.position.z)
    parts.pedal(-1)
    assert.ok(left.position.distanceTo(start) < 1e-6)
  })
}
test('steering moves the grip and eases the head back to neutral', () => {
  const rider = new Group(),
    torso = new Group(),
    head = new Group(),
    parts = { fork: new Group() }
  parts.fork.position.z = -0.69
  poseRider(rider, torso, head, parts, tools, 0, 0.94, false, false)
  const hand = rider.children[2]
  const start = hand.position.clone()
  parts.fork.rotation.y = 0.22
  parts.pose(0.016, 8, 1, false, 0)
  assert.ok(hand.position.distanceTo(start) > 0.05)
  assert.ok(torso.rotation.z > 0 && torso.rotation.z < 0.17)
  const angle = head.rotation.y
  parts.pose(0.016, 8, 0, false, 0)
  assert.ok(head.rotation.y > 0 && head.rotation.y < angle)
})

test('both bicycle gloves stay on the grips while the fork turns', () => {
  const rider = new Group(), fork = new Group()
  fork.position.z = -0.568
  const parts = { bikeFork: fork }
  poseRider(rider, new Group(), new Group(), parts, tools, 0, 0.995, false, true)
  const grips = [rider.children[2], rider.children[5]].map((glove) => {
    const grip = make(fork)
    grip.position.copy(glove.position).sub(fork.position)
    return { glove, grip }
  })
  for (const turn of [-1, 0, 1]) {
    fork.rotation.y = turn * 0.29
    parts.pose(0.05, 6, turn, false, 0.8)
    for (const { glove, grip } of grips)
      assert.ok(glove.position.distanceTo(grip.getWorldPosition(glove.position.clone())) < 1e-6)
  }
})
