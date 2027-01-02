import { courierService } from './src/courier.mjs'
import { railPay } from './src/rail-duty.mjs'
import { shiftPay } from './src/shift.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { service } from './src/transit-sim.mjs'
import { ojekService } from './src/ojek.mjs'
import { walletKey } from './src/economy.mjs'

const road = (x, z) => [x, z, 1, 0]
function setup() {
  const store = new Map()
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (k, v) => store.set(k, v) }
  const reload = () => service(road, storage)
  const trips = reload()
  return { trips, reload, store, ride: ojekService(road, trips.account) }
}
const stop = (ride, [x, z], speed = 0) => ride.act(x, z, speed)

test('ojek requires two separate stops and credits each order once', () => {
  const { ride, trips, reload } = setup()
  assert.equal(ride.start({ ...ride.jobs[0] }), false)
  for (const job of ride.jobs) {
    const before = trips.account.data.balance
    assert.ok(ride.start(job))
    assert.equal(ride.start(job), false)
    stop(ride, job.finish)
    stop(ride, job.start, -0.16)
    assert.equal(ride.onboard, false)
    ride.impact(9, 0)
    ride.move(3000)
    stop(ride, job.start)
    stop(ride, job.start)
    stop(ride, job.finish, 0.16)
    assert.ok(ride.onboard)
    assert.equal(trips.account.data.balance, before)
    ride.move(job.meters)
    assert.equal(stop(ride, job.finish).stars, 5)
    assert.equal(stop(ride, job.finish), undefined)
    assert.equal(trips.account.data.balance, before + job.price + 2000)
    assert.deepEqual(reload().account.data, trips.account.data)
  }
})
test('cancel without pay before or after pickup and reset passenger rating', () => {
  const { ride, trips } = setup()
  for (const onboard of [false, true]) {
    const job = ride.jobs[0]
    ride.start(job)
    if (onboard) stop(ride, job.start)
    ride.cancel()
    stop(ride, job.finish)
    assert.equal(trips.account.data.count, 0)
  }
  const job = ride.jobs[1]
  ride.start(job)
  stop(ride, job.start)
  ride.impact(3, 1)
  ride.impact(4, 1.5)
  ride.move(job.meters * 1.36)
  const item = stop(ride, job.finish)
  assert.equal(item.stars, 3)
  assert.equal(item.total, job.price)
})
test('mixed receipts persist and invalid ojek saves remain untouched', () => {
  const { ride, trips, reload, store } = setup()
  trips.start(trips.jobs[0], 0)
  stop(trips, trips.current.finish)
  const bst = {
    kind: 'bst',
    plan: 1,
    passengers: 6,
    skipped: [],
    impacts: 0,
    hardBrakes: 0,
    seconds: 515,
    allowance: 275,
    deadline: 270,
  }
  trips.account.credit({ ...bst, ...shiftPay(bst) })
  trips.account.credit({
    kind: 'rail',
    plan: 1,
    code: 'city',
    seconds: 503,
    emergency: 0,
    ...railPay('city', 503),
  })
  const delivery = courierService(road, trips.account)
  delivery.start(delivery.jobs[3])
  for (const point of delivery.current.stops) stop(delivery, point.at)
  const job = ride.jobs[2]
  ride.start(job)
  stop(ride, job.start)
  const item = stop(ride, job.finish)
  assert.deepEqual(
    reload().account.data.history.map((i) => i.kind),
    ['ojek', 'courier', 'rail', 'bst', 'becak'],
  )
  for (const change of [
    { job: 50 },
    { job: '2' },
    { price: 11000, total: 13000 },
    { stars: 3 },
    { tip: 0 },
    { total: 0 },
  ]) {
    const bad = { ...item, ...change }
    assert.throws(() => trips.account.credit(bad))
    const raw = JSON.stringify({
      ...trips.account.data,
      history: [bad, ...trips.account.data.history.slice(1)],
    })
    store.set(walletKey, raw)
    const account = reload().account
    assert.equal(account.saved, false)
    account.credit(item)
    assert.equal(store.get(walletKey), raw)
  }
})
