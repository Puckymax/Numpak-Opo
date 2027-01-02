import test from 'node:test'
import assert from 'node:assert/strict'
import {
  hauls,
  freightPay,
  freightService,
  loadTime,
  unloadTime,
  roadPose,
  dynamics,
} from './src/freight.mjs'
import { wallet, walletKey } from './src/economy.mjs'
import { contracts, wages } from './src/operator.mjs'
import { inCity } from './src/map.mjs'

function setup() {
  const map = new Map(),
    db = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
  const account = wallet([], db)
  return { db, account, service: freightService(account) }
}
function load(service, job) {
  assert(service.start(job))
  assert(!service.start(hauls[2]))
  assert(service.action())
  assert(!service.action())
  service.advance(loadTime, 1, 0)
  assert.equal(service.current.phase, 'drive')
  assert(!service.action())
}

test('Truck corridors stay in town, with continuous headings and no gaps', () => {
  for (const job of hauls) {
    let prev = roadPose(job, 0)
    for (let m = 1; m <= job.meters; m++) {
      const [x, z, a, b] = roadPose(job, m)
      assert(inCity(x, z))
      assert(Math.hypot(x - prev[0], z - prev[1]) < 2)
      assert(a * prev[2] + b * prev[3] > 0.9)
      prev = [x, z, a, b]
    }
  }
})
test('All five loads pay once, persist alongside 4G and keep the latest five receipts', () => {
  const { db, account, service } = setup()
  account.credit(wages(contracts[0], 23, 0))
  let balance = 70000
  for (const job of hauls) {
    load(service, job)
    while (service.current.meters < job.meters - 4 || service.current.speed) {
      const left = job.meters - service.current.meters
      const stop = service.current.speed ** 2 / (2 * dynamics(job.tons).brake)
      service.advance(0.025, left < stop + 3 ? -1 : 1, 0)
      assert(service.current.time < job.limit)
    }
    assert(service.action())
    assert(!service.action())
    service.advance(unloadTime - 0.1, 1, 0)
    assert.equal(account.data.balance, balance)
    const receipt = service.advance(0.11, 0, 0)
    assert.equal(receipt.stars, 5)
    assert.equal(receipt.total, job.base + 35000)
    assert(!service.action())
    service.advance(4, 1, 0)
    balance += receipt.total
    assert.equal(wallet([], db).data.balance, balance)
  }
  assert.equal(account.data.count, 6)
  assert.equal(account.data.history.length, 5)
})
test('Heavier loads accelerate and brake more slowly and stop short of obstacles', () => {
  const { service } = setup()
  const speeds = []
  for (const job of [hauls[0], hauls[4]]) {
    load(service, job)
    service.advance(3, 1, 1)
    const c = service.current
    speeds.push([c.speed, dynamics(job.tons).brake])
    const m = c.meters
    service.advance(0.1, 1, 0, false, () => true)
    assert.equal(c.meters, m)
    assert.equal(c.speed, 0)
    assert(c.damage > 0)
    assert(!service.impact(10))
    service.cancel()
  }
  assert(speeds[0][0] > speeds[1][0] && speeds[0][1] > speeds[1][1])
})
test('Cancelling during loading or unloading never pays. Late or damaged deliveries lose bonuses', () => {
  const { account, service } = setup(),
    job = hauls[0]
  service.start(job)
  service.action()
  service.cancel()
  load(service, job)
  while (service.current.meters < job.meters) service.advance(0.05, 1, 0)
  assert.equal(service.current.damage, 10)
  assert(service.action())
  service.cancel()
  service.advance(10, 1, 0)
  assert.equal(account.data.balance, 0)
  assert.equal(freightPay(job, job.limit + 1, 100).total, job.base)
})
test('Invalid order, duration, condition or tariff cannot overwrite a valid wallet', () => {
  const { account, db } = setup()
  const receipt = freightPay(hauls[1], 412, 20)
  account.credit(receipt)
  const saved = db.getItem(walletKey)
  for (const bad of [
    { plan: 0 },
    { job: 12 },
    { damage: -10 },
    { condition: 100 },
    { total: 500000 },
    { seconds: 2 },
    { stars: 5 },
  ]) {
    assert.throws(() => account.credit({ ...receipt, ...bad }))
    assert.equal(db.getItem(walletKey), saved)
  }
})

test('Steering stays within a lane, returns to center on release and stops with the truck', () => {
  const { service } = setup()
  load(service, hauls[2])
  service.advance(1, 0, 1)
  assert.equal(service.current.side, 0)
  for (let i = 0; i < 100; i++) service.advance(0.05, 1, 1)
  assert.equal(service.current.side, 1.25)
  for (let i = 0; i < 20; i++) service.advance(0.05, 1, 0)
  assert.equal(service.current.side, 0)
  for (let i = 0; i < 20; i++) service.advance(0.05, 1, -1)
  assert.equal(service.current.side, -1.25)
})
