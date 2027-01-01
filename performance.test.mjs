import test from 'node:test'
import assert from 'node:assert/strict'
import { renderSize } from './src/resolution.mjs'
import { frameSample } from './src/performance.mjs'

test('one initial timestamp is not a rendered interval', () => {
  const run = frameSample()
  assert.equal(run.frame(800), 30)
  assert.equal(run.result(), null)
})

test('real frame stalls count, suspended time does not', () => {
  const run = frameSample()
  run.frame(0)
  for (let i = 1; i <= 19; i++) run.frame(i * 20)
  run.suspend()
  run.frame(60000)
  assert.equal(run.frame(60620), 29)
  assert.deepEqual(run.result(), { fps: 20, p95: 20, seconds: 1, frames: 20, perSecond: [20] })
})

test('stop after 30 active seconds and include the final frame in P95', () => {
  const run = frameSample()
  run.frame(500)
  for (let i = 1; i < 10; i++) assert(run.frame(500 + i * 1000) > 0)
  assert.equal(run.frame(30500), 0)
  assert.equal(run.result().p95, 21000)
  assert.equal(run.result().fps, 1 / 3)
})

test('automatic size respects DPR and the active preset budget', () => {
  assert.deepEqual(renderSize(393, 793, 3, 2600000, 'auto'), [628, 1268])
  assert.deepEqual(renderSize(800, 450, 1, 1100000, 'invalid'), [800, 450])
  const [w, h] = renderSize(2560, 1440, 2, 595000, 'auto')
  assert(w * h <= 595000)
})

test('HD and Full HD rotate independently of DPR and the automatic pixel cap', () => {
  for (const [mode, w, h] of [['1080p', 1920, 1080], ['720p', 1280, 720]]) {
    assert.deepEqual(renderSize(393, 793, 3, 595000, mode), [h, w])
    assert.deepEqual(renderSize(793, 393, 1, 595000, mode), [w, h])
  }
})

test('regular 30, 45 and 60 FPS streams count each second exactly once', () => {
  for (const fps of [30, 45, 60]) {
    const run = frameSample()
    for (let i = 0; i <= 30 * fps; i++) run.frame(800 + i * 1000 / fps)
    assert.deepEqual(run.result().perSecond, Array(30).fill(fps))
  }
})

test('stalls leave empty seconds and partial seconds do not lower the minimum', () => {
  const run = frameSample()
  run.frame(0)
  run.frame(500)
  assert.deepEqual(run.result().perSecond, [])
  run.frame(1000)
  run.frame(3400)
  run.frame(4000)
  run.frame(4010)
  assert.deepEqual(run.result().perSecond, [2, 0, 0, 2])
})

test('an interval ending after the 30 second window stays in P95 but outside the buckets', () => {
  const run = frameSample()
  run.frame(0)
  assert.equal(run.frame(30100), 0)
  assert.equal(run.result().p95, 30100)
  assert.deepEqual(run.result().perSecond, Array(30).fill(0))
})
