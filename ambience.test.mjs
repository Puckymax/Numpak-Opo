import test from 'node:test'
import assert from 'node:assert/strict'
import { ambience, nearestSound } from './src/ambience.mjs'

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
