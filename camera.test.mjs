import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { neighbourhoodIndex } from './src/space.mjs'
import { cameraReach, followDistance, vehicleCamera } from './src/camera.mjs'

test('roof keeps the footpath clear and blocks a rising camera', () => {
  const furniture = neighbourhoodIndex()
  const world = { furniture, blocked: () => false }
  furniture.rectangle(0, 0, 0.8, 0.6, 3.33, 1.31, 3.65, 3.4)
  assert(!furniture.blocked(0, 0, 0.29))
  assert.equal(cameraReach(world, 0, 1.2, 0, 3, 1, 1), 1)
  const t = cameraReach(world, 0, 1.2, 0, 3, 4, 1)
  assert(t > 0.46 && t < 0.52)
  assert.equal(cameraReach(world, 0, 4, 0, 3, 0, 1), 1)
})
test('a thin pole between two clear endpoints stops the lens', () => {
  const furniture = neighbourhoodIndex(4)
  const world = { furniture, blocked: () => false }
  furniture.circle(0, 4, 0.07, 5)
  const lens = new Vector3(0, 2, 9)
  vehicleCamera(world)(lens, 0, 1, 0, 0, 2)
  assert(lens.z > 3.6 && lens.z < 3.8)
  assert(!furniture.blocked(lens.x, lens.z, 0.14, lens.y))
})
test('immediate retraction and frame-rate independent recovery after a tree', () => {
  for (const fps of [30, 60, 120]) {
    const update = followDistance()
    assert.equal(update(0, 0, 0, 5), 5)
    assert.equal(update(0, 0, 0.1, 1), 1)
    let d
    for (let i = 1; i <= fps / 2; i++) d = update(0, 0, 0.1 + i / fps, 5)
    assert(Math.abs(d - (5 - 4 * Math.exp(-3.5))) < 1e-6)
    assert.equal(update(20, 0, 0.61, 5), 5)
  }
})

test('a parked tanker raises the exterior view over its roof, preserving zoom and easing back', () => {
  const world = { furniture: neighbourhoodIndex(), blocked: () => false }
  const camera = vehicleCamera(world)
  const tanker = { x: 3.33, z: 0, angle: 0, half: 4.3, width: 1.26, roof: 3.7 }
  const aim = new Vector3(0, 1.55, 0)
  function view(time, parked) {
    const lens = new Vector3(9, 4.15, 0)
    const distance = lens.distanceTo(aim)
    camera(lens, ...aim, time, 4.9, parked)
    assert(Math.abs(lens.distanceTo(aim) - distance) < 1e-8)
    return lens
  }
  const lifted = view(0, tanker)
  assert(aim.y + ((lifted.y - aim.y) * (tanker.x - tanker.width)) / lifted.x > tanker.roof)
  const clear = { ...tanker, z: 15 }
  const recovery = view(0.05, clear)
  assert(4.15 < recovery.y && recovery.y < lifted.y)
  assert.equal(view(1, clear).y, 4.15)
  assert.equal(view(2, { ...tanker, roof: 1.5 }).y, 4.15)
})
