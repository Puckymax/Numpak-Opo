import test from 'node:test'
import assert from 'node:assert/strict'
import { exchangePose } from './src/exchange.mjs'
import { doorOffset } from './src/foot.mjs'

for (const mode of ['bus', 'rail']) {
  test(mode + ' • one actor from boarding to the next stop', () => {
    for (let i = 0; i < 4; i++) {
      const actor = 1 - (i % 2)
      const occupied = exchangePose(mode, i, actor, true, 8, false)
      assert.equal(occupied.sit, 1)
      for (const arrived of [false, true]) {
        const next = exchangePose(mode, i + 1, actor, arrived, 0, arrived && i === 3)
        for (const key of ['x', 'y', 'z', 'sit']) assert.equal(next[key], occupied[key])
        assert(Math.abs(Math.cos(next.yaw - occupied.yaw) - 1) < 1e-9)
      }
    }
    assert.equal(exchangePose(mode, 4, 1, true, 8, true), null)
    assert.equal(exchangePose(mode, -1, 0, false, 0, true), null)
  })
  test(mode + ' • continuous path, clear doors, no overlapping passengers', () => {
    const poses = (time) => [0, 1].map((k) => exchangePose(mode, 2, k, true, time, false))
    let prev = poses(0)
    const crossed = new Set()
    for (let j = 1; j <= 800; j++) {
      const [a, b] = poses(j / 100)
      assert(Math.hypot(a.x - b.x, a.z - b.z) > 0.55)
      for (const [k, p] of [a, b].entries()) {
        const q = prev[k]
        assert(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.033)
        assert(Math.abs(p.yaw - q.yaw) < 0.13)
        assert(Math.abs(p.sit - q.sit) < 0.04)
        if (Math.abs(p.x - (mode === 'bus' ? -1.2 : 1.46)) < 0.22) {
          crossed.add(k)
          assert(j >= 100 && j < 800)
          assert(Math.abs(p.z - (mode === 'rail' ? -doorOffset : k ? -2.9 : 1.2)) < 0.01)
        }
      }
      prev = [a, b]
    }
    assert.equal(crossed.size, 2)
    assert.equal(prev[0].sit, 0)
    assert.equal(prev[1].sit, 1)
  })
}
