import test from 'node:test'
import assert from 'node:assert/strict'
import { ambience, nearestSound, streetSound, puddleAt } from './src/ambience.mjs'

const mix = (opts) =>
  Object.fromEntries(ambience({ minute: 600, ...opts }).layers.map((l) => [l.name.slice(5), l.gain]))

test('Pasar dan stasiun mengikuti jarak serta arah kanan kamera', () => {
  const points = [
    [100, 0],
    [-10, 0],
  ]
  const position = (x, right = 1) => nearestSound(points, x, 0, right, 0, 60)
  assert(position(0).pan < 0)
  assert.equal(position(0).pan, -position(0, -1).pan)
  assert(position(20).level < position(0).level)
  assert.equal(position(-10).pan, 0)
  assert.equal(position(-80).level, 0)
  assert(!mix({ market: position(-80) }).pasar)
})
test('Kicau pagi mereda siang hari, pasar tutup malam, stasiun tetap terdengar', () => {
  const market = { level: 1, pan: 0 }
  const at = (minute) => mix({ minute, market, station: market, traffic: 1 })
  assert(at(390).burung > at(720).burung)
  assert(at(720).pasar && !at(1320).pasar)
  assert(at(1380).stasiun < at(720).stasiun && at(1380).stasiun > 0)
  assert(at(1380).serangga && !at(1380).burung)
  assert.deepEqual(at(0), at(1440))
})
test('Gerimis berbaur dengan hujan deras, suara atap hanya di kabin', () => {
  assert(!mix({ cabin: true }).kabin)
  assert(mix({ rain: 0.2 }).gerimis && !mix({ rain: 0.2 }).deras)
  assert(mix({ rain: 0.6 }).gerimis && mix({ rain: 0.6 }).deras)
  assert(mix({ rain: 1, cabin: true }).kabin && !mix({ rain: 1 }).kabin)
  assert(!mix({ rain: 1 }).burung && !mix({ rain: 1 }).gerimis)
})
test('Desis dan percikan membutuhkan laju, ban dan jalan basah, termasuk saat mundur', () => {
  const wet = { minute: 600, water: 1, puddle: 1, tyres: true, speed: 15 }
  assert.equal(ambience(wet).splash, 1)
  assert.deepEqual(ambience(wet), ambience({ ...wet, speed: -15 }))
  for (const change of [{ speed: 0 }, { tyres: false }, { water: 0 }]) {
    assert.equal(ambience({ ...wet, ...change }).splash, 0)
    assert(!mix({ ...wet, ...change })['jalan-basah'])
  }
  assert(mix({ ...wet, puddle: 0 })['jalan-basah'])
  assert.equal(ambience({ ...wet, puddle: 0 }).splash, 0)
})

test('Arah lalu lintas mengikuti kendaraan sekitar, tanpa menghitung bus sendiri', () => {
  const bus = { g: { visible: true, position: { x: 5, z: 0 } } }
  const road = { dist: 0, w: 10 }
  const passing = streetSound(road, [bus], 0, 0, 1, 0)
  assert(passing.trafficPan > 0)
  assert(passing.traffic > streetSound(road, [bus], 0, 0, 1, 0, bus).traffic)
  assert.equal(streetSound(road, [bus], 0, 0, -1, 0).trafficPan, -passing.trafficPan)
  assert.equal(streetSound({ dist: 90 }, [bus], 0, 0, 1, 0, bus).traffic, 0)
})

test('Genangan memakai UV berulang di sisi kanan jalan dan surut saat mengering', () => {
  const texels = new Uint8Array(256 * 256)
  const road = { avenue: true, dist: 4, w: 16, u: -1, v: 10, a: 1, b: 0 }
  texels[248 + 192 * 256] = 158
  assert.equal(puddleAt(texels, road, -1, 14, 1), 1)
  assert.equal(puddleAt(texels, road, -1, 6, 1), 0)
  assert.equal(puddleAt(texels, { ...road, u: 31 }, 31, 14, 1), 1)
  assert(puddleAt(texels, road, -1, 14, 0.3) < 0.5)
  assert.equal(puddleAt(texels, road, -1, 14, 0), 0)
  assert.equal(puddleAt(texels, { ...road, avenue: false }, -1, 14, 1), 0)
})
