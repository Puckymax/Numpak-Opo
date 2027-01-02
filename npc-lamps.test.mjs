import test from 'node:test'
import assert from 'node:assert/strict'
import { lampState, runningLights, stopSignal, updateLamps, yieldSignal } from './src/npc-lamps.mjs'

test('Rem mengikuti perlambatan, berhenti dan pedal, bukan batas kecepatan atau lepas gas BST', () => {
  const s = lampState()
  for (const [v, manual, brake] of [
    [7, false, false],
    [6.962, false, false],
    [6, false, true],
    [6, false, true],
    [6, false, false],
    [0, false, true],
    [0, false, true],
    [1, true, true],
    [1.5, false, true],
    [2, false, false],
  ]) {
    updateLamps(s, 0.1, v, 12, manual, 0)
    assert.equal(s.brake, brake)
  }
  assert.equal(s.room, 12)
  updateLamps(s, 0, 0, 12, true, 1)
  assert.equal(s.brake, false)
})

test('Sein berkedip 90 kali per menit simulasi dan menyala langsung ketika berganti arah', () => {
  const s = lampState()
  let count = 0
  for (let i = 0; i < 600; i++) {
    const before = s.flash
    updateLamps(s, 1 / 60, 8, 20, false, -1)
    if (!before && s.flash === -1) count++
  }
  assert.equal(count, 15)
  for (const side of [1, 0, -1]) {
    updateLamps(s, 0.01, 8, 20, false, side)
    assert.equal(s.flash, side)
  }
})

test('Bus mendekati halte, membuka pintu, bersiap berangkat dan mengantre', () => {
  const s = lampState()
  assert.equal(stopSignal(s, 35, false, false, 1), 0)
  assert.equal(stopSignal(s, 25, false, false, 1), -1)
  assert.equal(stopSignal(s, 110, true, false, 0), 0)
  assert.equal(stopSignal(s, 110, true, true, 0), 1)
  assert.equal(stopSignal(s, 110, false, false, 0), 1)
  assert.equal(stopSignal(s, 100, false, false, 10), 1)
  assert.equal(stopSignal(s, 95, false, false, 5), 0)
})

test('Menepi setelah memberi isyarat, diam saat terhalang, kembali dalam lajur setelah sirene berlalu', () => {
  const s = lampState()
  function tick(active, travel) {
    const side = yieldSignal(s, 0.1, travel, active, 0.28)
    updateLamps(s, 0.1, travel * 10, 10, false, side)
    assert.ok(s.shift >= 0 && s.shift <= 0.28)
    return side
  }
  assert.equal(tick(true, 1), -1)
  assert.equal(s.shift, 0)
  for (let i = 0; i < 10; i++) tick(true, 0)
  assert.equal(s.shift, 0)
  for (let i = 0; i < 20; i++) tick(true, 1)
  assert.equal(s.shift, 0.28)
  assert.equal(tick(false, 1), 0)
  for (let i = 0; i < 14; i++) tick(false, 1)
  assert.equal(s.side, 1)
  for (let i = 0; i < 20; i++) tick(false, 1)
  assert.equal(s.shift, 0)
  assert.equal(s.side, 0)
})

test('Malam, hujan, transisi matahari dan lampu siang motor', () => {
  assert.equal(runningLights(50, false, false), 0)
  assert.equal(runningLights(50, false, true), 0.28)
  assert.equal(runningLights(50, true, false), 0.78)
  assert.equal(runningLights(5, false, false), 0.5)
  assert.equal(runningLights(-12, true, true), 1)
})
