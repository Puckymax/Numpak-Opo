import assert from 'node:assert/strict'
import test from 'node:test'
import { courierService, validCourierReceipt } from './src/courier.mjs'
import { walletKey } from './src/economy.mjs'
import { service } from './src/transit-sim.mjs'

function setup() {
  const state = new Map()
  const storage = { getItem: (k) => state.get(k) ?? null, setItem: (k, v) => state.set(k, v) }
  const road = (x, z) => [x, z, 1, 0]
  const reload = () => service(road, storage).account
  const account = reload()
  const ride = courierService(road, account)
  const stop = (n, speed = 0) => ride.act(ride.current.stops[n].X, -2.05, speed)
  return { ride, stop, reload, account, state }
}

test('courier follows every address in order and pays only once after the last stop', () => {
  const { ride, stop, reload, account } = setup()
  let sum = 0
  assert.deepEqual(
    ride.jobs.map((j) => j.maximum),
    [8500, 12500, 21500, 21000],
  )
  for (const job of ride.jobs) {
    assert.equal(ride.start({ ...job }), false)
    assert(ride.start(job))
    assert(!ride.start(job))
    assert(!ride.impact(9, 1))
    for (let n = 0; n < job.stops.length; n++) {
      stop((n + 1) % job.stops.length)
      stop(n, -0.16)
      assert.equal(ride.index, n)
      assert.equal(account.data.balance, sum)
      const result = stop(n)
      if (n === job.drops.length) assert(validCourierReceipt(result))
      else assert.equal(typeof result, 'string')
    }
    sum += job.maximum
    assert.equal(ride.act(job.drops.at(-1).X, -2.05, 0), undefined)
    assert.equal(account.data.balance, sum)
    assert.deepEqual(reload().data, account.data)
  }
})

test('damage applies only to remaining parcels, with a cooldown and floor', () => {
  const { ride, stop } = setup()
  ride.start(ride.jobs[3])
  stop(0)
  assert(!ride.impact(1.9, 0))
  stop(1)
  assert(ride.impact(-2, 1))
  assert(!ride.impact(10, 2.99))
  stop(2)
  for (let i = 3; i <= 13; i += 2) ride.impact(4, i)
  const slip = stop(3)
  assert.deepEqual(slip.conditions, [100, 80, 0])
  assert.equal(slip.bonus, 3600)
  assert.equal(slip.total, 18600)
  assert.equal(slip.stars, 3)
})

test('cancel at any stage discards progress without credit', () => {
  const { ride, stop, account } = setup()
  for (let stage = 0; stage < 4; stage++) {
    ride.start(ride.jobs[3])
    for (let n = 0; n < stage; n++) stop(n)
    ride.impact(4, 0)
    ride.cancel()
    assert.equal(ride.condition, 100)
    assert.equal(ride.current, null)
    assert.deepEqual(ride.delivered, [])
    assert.equal(account.data.balance, 0)
  }
})

test('wallet validates courier plan, amounts and damage without overwriting bad saves', () => {
  const { ride, stop, account, state, reload } = setup()
  ride.start(ride.jobs[1])
  stop(0)
  stop(1)
  ride.impact(3, 4)
  const slip = stop(2)
  for (const change of [
    { job: '1' },
    { job: 99 },
    { plan: 2 },
    { base: 0 },
    { bonus: 4000 },
    { total: 0 },
    { stars: 0 },
    { conditions: [100] },
    { conditions: [80, 100] },
    { conditions: [90, 90] },
    { conditions: [120, 60] },
  ]) {
    const bad = { ...slip, ...change }
    assert.throws(() => account.credit(bad))
    const raw = JSON.stringify({ ...account.data, history: [bad] })
    state.set(walletKey, raw)
    const recovered = reload()
    assert.equal(recovered.saved, false)
    recovered.credit(slip)
    assert.equal(state.get(walletKey), raw)
  }
})
