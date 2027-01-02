import test from 'node:test'
import assert from 'node:assert/strict'
import { clockLabel, solarDate, soloTime, solarClock, solarKey, sunAt, phaseName } from './src/solar.mjs'
const date = (iso) => solarDate(soloTime(Date.parse(iso + 'T12:00:00+07:00')).day)
test('Solo equinox follows east (+X), overhead north (-Z), then west', () => {
  const day = date('2027-03-21')
  assert(Math.abs(day.noon - 705) < 3)
  assert(Math.abs(day.dawn - 342) < 4 && Math.abs(day.dusk - 1068) < 4)
  const morning = sunAt(day, day.dawn)
  assert(morning.x > 0.99 && Math.abs(morning.altitude + 0.833) < 0.001)
  assert(sunAt(day, day.dusk).x < -0.99)
  assert(sunAt(day, day.noon).z < 0 && sunAt(day, day.noon).altitude > 81)
})
test('June and December tracks cross different sides of the zenith', () => {
  for (const [iso, sign, alt] of [
    ['2028-06-21', -1, 59],
    ['2028-12-21', 1, 74],
  ]) {
    const day = date(iso),
      peak = sunAt(day, day.noon)
    assert(Math.abs(peak.altitude - alt) < 1 && peak.z * sign > 0)
    for (let t = 0; t < 1440; t++) {
      const p = sunAt(day, t)
      assert(Math.abs(Math.hypot(p.x, p.y, p.z) - 1) < 1e-10)
      assert(p.azimuth >= 0 && p.azimuth < 360)
    }
  }
})
test('WIB midnight, leap day, adjustable rate and pause use simulation seconds only', () => {
  const ms = Date.parse('2028-02-28T16:59:30Z')
  const db = new Map()
  const store = { getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }
  const a = solarClock(store, ms)
  assert.equal(clockLabel(soloTime(ms).minute), '23:59')
  assert.equal(clockLabel(soloTime(ms + 30000).minute), '00:00')
  a.set(1439, 120)
  a.advance(1)
  assert.equal(a.date.day, date('2028-02-29').day)
  assert.equal(clockLabel(a.minute), '00:01')
  a.set(600, 0)
  a.advance(5400)
  assert.equal(a.minute, 600)
  a.set(600, 30)
  a.advance(60)
  a.persist()
  const b = solarClock(store, ms)
  assert.equal(b.minute, 630)
  assert.equal(b.rate, 30)
  assert.deepEqual([...db.keys()], [solarKey])
})
test('bad preferences, storage denial and freeze do not poison the clock', () => {
  const a = solarClock({
    getItem: () => '{',
    setItem: () => {
      throw Error()
    },
  })
  assert(!a.set(1440) && !a.set(-2) && !a.set(20, 99) && !a.set(NaN))
  assert.equal(a.minute, 480)
  assert(a.set(0, 1))
  assert.equal(a.saved, false)
  a.advance(60)
  assert.equal(a.minute, 1)
  assert.deepEqual(
    [-15, -3, 10, 60].map((v) => phaseName(v, true)),
    ['Malam', 'Fajar', 'Pagi', 'Siang'],
  )
  assert.equal(phaseName(-3, false), 'Senja')
})
