import test from 'node:test'
import assert from 'node:assert/strict'
import { forecast } from './src/forecast.mjs'

test('Overcast precedes rain and standing water outlasts the shower', () => {
  const f = forecast()
  f.select(4)
  f.advance(6)
  assert.equal(f.label, 'Mendung')
  assert(f.cloud > 0.8 && !f.rain && !f.water)
  f.advance(6.1)
  assert(f.rain === 1 && f.water > 0 && f.water < 1)
  f.advance(6)
  assert.equal(f.water, 1)
  f.select(0)
  f.advance(12.1)
  assert(!f.rain && !f.cloud && f.water > 0.5)
  f.advance(36)
  assert.equal(f.water, 0)
})

test('Manual changes are continuous, cancellable and reject invalid targets', () => {
  const f = forecast()
  f.select(4)
  f.advance(9)
  const before = f.level
  f.select(2)
  assert.equal(f.level, before)
  for (const v of [-1, 5, 0.3, NaN, '2', null]) assert(!f.select(v))
  assert.equal(f.target, 2)
  f.advance(3 * (before - 2))
  assert.equal(f.level, 2)
  assert(!f.changing)
})

test('Automatic fronts visit all five conditions and reverse without disturbing other clocks', () => {
  const f = forecast(() => 0)
  f.select('auto')
  const labels = []
  for (let i = 0; i < 8; i++) {
    f.advance(16)
    labels.push(f.label)
    const before = f.level
    for (const dt of [0, NaN, -1, Infinity]) f.advance(dt)
    assert.equal(f.level, before)
    f.advance(4)
  }
  assert.deepEqual(labels, [
    'Berawan',
    'Mendung',
    'Gerimis',
    'Hujan deras',
    'Gerimis',
    'Mendung',
    'Berawan',
    'Cerah',
  ])
})

test('Quick controls override automatic mode and retain the original drying time', () => {
  const f = forecast()
  f.select('auto')
  f.advance(14)
  f.select(4, true)
  assert(!f.automatic && !f.changing && f.rain === 1 && f.water === 1)
  f.select(0, true)
  f.advance(18)
  assert.equal(f.water, 0.5)
  f.advance(18)
  assert.equal(f.water, 0)
})

test('Rain and drying remain consistent across different frame rates', () => {
  const run = (fps) => {
    const f = forecast(() => 0.5)
    f.select('auto')
    for (let i = 0; i < 68 * fps; i++) f.advance(1 / fps)
    return f
  }
  const a = run(5),
    b = run(60)
  assert(Math.abs(a.water - b.water) < 0.002 && Math.abs(a.level - b.level) < 1e-8)
  assert(a.water > 0 && a.water < 1)
})
