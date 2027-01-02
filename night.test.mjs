import test from 'node:test'
import assert from 'node:assert/strict'
import { lightLevels, lightField, fieldSize } from './src/night.mjs'
import { sunAt, solarDate, soloTime } from './src/solar.mjs'

test('5B • lamps follow solar elevation in both seasons, rain and reverse time jumps', () => {
  for (const month of ['06', '12']) {
    const date = solarDate(soloTime(Date.parse('2027-' + month + '-21T12:00:00+07:00')).day)
    const at = (m) => lightLevels(sunAt(date, m).altitude, m, false)
    assert.deepEqual(at(720), { street: 0, shop: 0, home: 0 })
    assert.equal(at(date.dawn - 24).street, 1)
    assert.equal(at(date.dawn + 24).street, 0)
    assert(at(date.dusk).street > 0 && at(date.dusk).street < 1)
    assert.equal(at(date.dusk + 24).street, 1)
    assert(at(1200).shop > at(1439).shop)
    assert.deepEqual(at(0), at(1439))
    assert.equal(at(720).street, 0)
  }
  assert(lightLevels(3, 1080, true).street > lightLevels(3, 1080, false).street)
  assert.equal(lightLevels(30, 720, true).street, 0)
})
test('5B • overlapping pools stay aligned across cache boundaries and map jumps', () => {
  const lamp = { x: -8.5, z: 2.5, radius: 19, channel: 0, power: 0.7 }
  const field = lightField([lamp, lamp, { ...lamp, channel: 2, power: 0.3 }])
  const read = (x, z, c = 0) => field.data[((z - field.z + 128) * fieldSize + x - field.x + 128) * 4 + c]
  assert(field.update(0, 0))
  assert.equal(read(-9, 2), 255)
  assert.equal(read(-9, 2, 2), 77)
  assert.equal(read(-9, 2, 1), 0)
  const edge = read(-1, 2)
  assert(edge > 0 && edge < 255)
  assert.equal(read(10, 2), 0)
  assert(!field.update(29, 28))
  assert(field.update(-37.4, 29.8))
  assert.equal(read(-1, 2), edge)
  assert(field.update(12000, 27000))
  assert(!field.data.some(Boolean))
})
