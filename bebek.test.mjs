import assert from 'node:assert/strict'
import test from 'node:test'
import { bebekGear, bebekIndicator, bebekKph, hornClip, layers } from './src/sfx.mjs'

const mix = (kph, throttle = true) => layers(12, kph / 3.6, kph / 105, throttle, false)

test('Bebek • dua rekaman satu silinder, langsam, beban gas dan klakson', () => {
  assert.deepEqual(
    mix(0, false).map(([name]) => name),
    ['single0'],
  )
  assert.equal(hornClip(12), 'klakson-matic')
  for (let kph = 1; kph <= 105; kph++) {
    const moving = mix(kph)
    for (const [name, gain, rate] of moving) {
      assert(['single0', 'single1', 'road'].includes(name))
      assert(gain > 0 && gain < 0.5 && rate > 0.65 && rate < 1.6)
    }
    assert(moving.reduce((sum, [, gain]) => sum + gain, 0) < 0.8)
  }
  assert(mix(60)[1][1] > mix(60, false)[1][1])
})

test('Bebek • putaran turun saat ganti gigi lalu naik lagi', () => {
  assert.deepEqual(
    [0, 1, 21, 40, 63, 105].map((kph) => bebekGear(kph / 3.6)),
    [0, 1, 2, 3, 4, 4],
  )
  const pitch = (kph) => mix(kph).find(([name]) => name === 'single1')[2]
  for (const kph of [21, 40, 63]) {
    assert(pitch(kph - 0.1) > pitch(kph))
    assert(pitch(kph + 3) > pitch(kph))
  }
})

test('Bebek • HUD dan panel mengikuti gigi audio tepat pada ambang perpindahan', () => {
  for (const [kph, expected] of [[0, 'N'], [0.59, 'N'], [-3, 'R'], [1, '1'], [20.99, '1'],
    [21, '2'], [39.99, '2'], [40, '3'], [62.99, '3'], [63, '4'], [105, '4']]) {
    const v = kph / 3.6
    assert.equal(bebekIndicator(v), expected)
    assert.equal(bebekKph(v), Math.floor(Math.abs(kph)))
    if (kph > 0.59) assert.equal(Number(expected), bebekGear(v))
  }
})
