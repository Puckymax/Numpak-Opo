import test from 'node:test'
import assert from 'node:assert/strict'
import { service } from './src/transit-sim.mjs'
import { quote, fare, walletKey, garageKey, dailyKey, previousKey, legacyKey, rupiah } from './src/economy.mjs'

const road = (x, z) => [x, z, 1, 0]
function store(raw = null) {
  return {
    getItem(key) {
      if (key === garageKey || key === legacyKey || key === dailyKey || key === previousKey) return null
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

import { newShift, shiftPay } from './src/shift.mjs'
function completeShift() {
  const shift = newShift(270)
  for (let i = 0; i < 5; i++) {
    shift.record(i)
    shift.update(8, 1, 0, Infinity, true, true)
    if (i < 4) shift.update(45, 1, 10, Infinity, false, false)
  }
  return shift.receipt()
}
test('4A wallet is copied once, retains historic prices and paid work shares a five-entry ledger', () => {
  const previous = JSON.stringify({
    balance: 10000,
    count: 1,
    stars: 5,
    history: [{ job: 2, price: 8000, tip: 2000, stars: 5, impacts: 0, detour: false }],
  })
  const map = new Map([[legacyKey, previous]])
  const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
  const trips = service(road, storage)
  assert.equal(trips.account.data.balance, 10000)
  assert.equal(map.get(legacyKey), previous)
  const receipt = completeShift()
  assert.equal(receipt.total, 55000)
  trips.account.credit(receipt)
  trips.act(148, 0, 0, 0)
  finish(trips)
  const mixed = service(road, storage).account
  assert.equal(mixed.data.balance, 74500)
  assert.deepEqual(
    mixed.data.history.map((h) => h.kind),
    ['becak', 'bst', 'becak'],
  )
  for (let i = 0; i < 6; i++) mixed.credit(completeShift())
  const loaded = service(road, storage).account
  assert.equal(loaded.data.balance, 404500)
  assert.equal(loaded.data.history.length, 5)
  assert.equal(loaded.data.count, 9)
  assert.equal(map.get(legacyKey), previous)
  assert.throws(() => loaded.credit({ ...receipt, total: 99999 }))
  assert.equal(loaded.data.balance, 404500)
})
test('blocked migration keeps old balance, corrupt v2 does not rewind to legacy data', () => {
  const storage = {
    getItem: (k) =>
      k === legacyKey
        ? JSON.stringify({
            balance: 9500,
            count: 1,
            stars: 5,
            history: [{ job: 2, price: 7500, tip: 2000, stars: 5, impacts: 0, detour: false }],
          })
        : null,
    setItem() {
      throw Error('quota')
    },
  }
  const { account } = service(road, storage)
  assert.equal(account.saved, false)
  assert.equal(account.data.balance, 9500)
  account.credit(completeShift())
  assert.equal(account.data.balance, 64500)
  const broken = service(road, { getItem: (k) => (k === walletKey ? 'oops' : storage.getItem(k)) }).account
  assert.equal(broken.saved, false)
  assert.equal(broken.data.balance, 0)
})
test('BST covers delays in traffic and rejects duplicate boarding at a stop', () => {
  const s = newShift(270)
  assert.equal(s.receipt(), null)
  s.record(0)
  s.update(7, 1, 0, Infinity, true, false)
  assert.equal(s.passengers, 2)
  for (let i = 0; i < 10; i++) s.update(0.1, 1, 0, Infinity, true, true)
  assert.equal(s.passengers, 3)
  s.update(90, 1, 0, 0, false, false, 1)
  assert.equal(s.allowance, 90)
  assert.equal(s.impacts, 0)
  const late = { ...completeShift(), seconds: 271 }
  assert.equal(shiftPay(late).punctual, 0)
  assert.equal(shiftPay({ ...late, allowance: 1 }).punctual, 10000)
  assert.equal(shiftPay({ ...late, impacts: 40 }).total, 0)
})
