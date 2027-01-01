import test from 'node:test'
import assert from 'node:assert/strict'
import { rippleFrames, tileSize, frameCount } from './src/ripples.mjs'

test('rain tiles contain bounded, changing normals with a continuous loop', () => {
  const frames = rippleFrames()
  assert.deepEqual(frames, rippleFrames())
  const stride = 2 * tileSize ** 2
  assert.equal(frames.length, stride * frameCount)
  const changes = []
  for (let i = 0; i < frameCount; i++) {
    let difference = 0,
      flat = 0
    for (let k = i * stride; k < (i + 1) * stride; k += 2) {
      const n = Math.hypot(frames[k] - 128, frames[k + 1] - 128)
      assert(n <= 127)
      if (n === 0) flat++
      difference += Math.abs(frames[k] - frames[(k + stride) % frames.length])
    }
    assert(flat > tileSize ** 2 * 0.25 && flat < tileSize ** 2 * 0.99)
    changes.push(difference)
  }
  assert(Math.min(...changes) > 0)
  assert(changes.at(-1) < (2 * changes.reduce((a, b) => a + b)) / frameCount)
})
