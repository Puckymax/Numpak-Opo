import test from 'node:test'
import assert from 'node:assert/strict'
import { service } from './src/transit-sim.mjs'
import { quote, fare, walletKey, rupiah } from './src/economy.mjs'

const road = (x, z) => [x, z, 1, 0]
function store(raw = null) {
  return {
    getItem(key) {
      assert.equal(key, walletKey)
      return raw
    },
    setItem(key, value) {
      assert.equal(key, walletKey)
      raw = value
    },
  }
}
function finish(trips, time = 50) {
  const [x, z] = trips.current.finish
  trips.act(x, z, 0, time)
  assert.equal(trips.current, null)
  return trips.account.data.history[0]
}
test('route quotes follow bends and format whole game rupiah', () => {
  assert.deepEqual(
    quote((x) => [x, Math.abs(20 - x) * 0.75], 0, 40),
    { meters: 50, price: 6000 },
  )
  assert.equal(rupiah(fare(250)), 'Rp10.000')
})
test('eight fixed fares share four cooldowns without changing rank destinations', () => {
  const trips = service(road, store())
  assert.equal(trips.jobs.length, 8)
  let sum = 0
  for (const job of trips.jobs) {
    const t = job.id * 50
    assert.ok(trips.start(job, t))
    assert.equal(trips.start(job, t), false)
    assert.equal(trips.status(...job.finish.slice(0, 2), t).distance, 0)
    if (job.id >= 4) assert.notEqual(job.end, job.point.end)
    const bill = finish(trips, t + 5)
    assert.equal(bill.job, job.id)
    assert.equal(bill.tip, 2000)
    sum += job.price + 2000
    assert.equal(trips.account.data.balance, sum)
    assert.equal(trips.start(trips.jobs[(job.id + 4) % 8], t + 44), false)
  }
})
test('no reward on cancellation, early arrival, motion or repeated delivery', () => {
  const trips = service(road, store())
  trips.act(148, 0, 0, 10)
  trips.act(248, 0, 0, 70)
  trips.act(264, 0, 1, 75)
  trips.cancel()
  assert.equal(trips.account.data.balance, 0)
  trips.act(148, 0, 0, 90)
  finish(trips, 120)
  trips.act(264, 0, 0, 120)
  assert.equal(trips.account.data.count, 1)
})
test('waiting is free, impacts debounce and looping never earns more', () => {
  const trips = service(road, store())
  for (let i = 0; i < 4; i++) {
    trips.start(trips.jobs[2], i * 2000)
    trips.move(i === 3 ? 180 : 116)
    trips.impact(1, 4)
    for (let j = 0; j < i; j++) {
      trips.impact(-3, 10 * j)
      trips.impact(3, 10 * j + 0.1)
    }
    const bill = finish(trips, i * 2000 + 1600)
    assert.equal(bill.impacts, i)
    assert.equal(bill.stars, [5, 4, 3, 1][i])
    assert.equal(bill.price, 7500)
    assert.equal(bill.tip, [2000, 1000, 0, 0][i])
  }
})
test('reload restores totals, retains five latest trips and discards unfinished rides', () => {
  const shared = store()
  const trips = service(road, shared)
  const other = service(road, shared)
  for (let i = 0; i < 7; i++) {
    trips.start(trips.jobs[i], i * 100)
    finish(trips, i * 100 + 30)
  }
  other.start(other.jobs[7], 0)
  finish(other)
  trips.start(trips.jobs[2], 800)
  const loaded = service(road, shared)
  assert.equal(loaded.ride, null)
  assert.deepEqual(loaded.account.data, other.account.data)
  assert.deepEqual(
    loaded.account.data.history.map((item) => item.job),
    [7, 6, 5, 4, 3],
  )
  assert.equal(loaded.account.data.stars, 40)
})
test('invalid data, storage denial and quota errors leave a playable session', () => {
  for (const raw of ['{', '{"balance":-30}', '{"balance":7500,"count":1,"stars":5,"history":[{}]}']) {
    const storage = store(raw)
    const trips = service(road, storage)
    trips.start(trips.jobs[0], 0)
    finish(trips)
    assert.equal(trips.account.saved, false)
    assert.equal(storage.getItem(walletKey), raw)
  }
  for (const failure of ['getItem', 'setItem']) {
    const storage = store()
    storage[failure] = () => {
      throw Error('blocked')
    }
    const trips = service(road, storage)
    trips.act(148, 0, 0, 1)
    finish(trips)
    assert.equal(trips.account.saved, false)
    assert.equal(trips.account.data.balance, 9500)
  }
})
