import test from 'node:test'
import assert from 'node:assert/strict'
import { fireService, firePay, validFireReceipt, calls, capacity } from './src/fire.mjs'
import { wallet, walletKey } from './src/economy.mjs'

function setup() {
  const map = new Map()
  const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
  const reload = () => wallet([], storage)
  const account = reload()
  const fire = fireService((x, z) => [x, z, 1, 0], account)
  return { fire, account, reload, map }
}
const xy = (p) => p.slice(0, 2)
test('damkar needs a stop, water, and each rescue in sequence before a single payment', () => {
  const { fire, account, reload } = setup()
  let sum = 0
  for (const job of fire.jobs) {
    assert(!fire.start({ ...job }))
    assert(fire.start(job))
    assert(!fire.start(job))
    const truck = xy(job.at)
    fire.advance(18, ...truck, true)
    assert.equal(fire.current.water, capacity)
    assert(!fire.deploy(...truck, -0.16))
    assert(!fire.deploy(0, 0, 0))
    assert(fire.deploy(...truck, 0))
    assert(!fire.deploy(...truck, 0))
    fire.rescue(...xy(job.people[0]))
    assert.equal(fire.current.saved, 0)
    fire.advance(14, ...truck, true)
    if (job.litres > capacity) {
      assert(fire.current.refilling)
      fire.advance(3, 0, 0, true)
      assert.equal(fire.current.water, 0)
      fire.advance(3, ...truck, true)
      assert.equal(fire.current.water, capacity)
      fire.advance(6, ...truck, true)
    }
    assert.equal(fire.current.phase, 'rescue')
    fire.rescue(0, 0)
    assert.equal(fire.current.saved, 0)
    let slip
    for (const p of job.people) {
      assert.equal(account.data.balance, sum)
      slip = fire.rescue(...xy(p))
    }
    assert(validFireReceipt(slip))
    assert.equal(slip.stars, 5)
    sum += job.base + job.residents * 10000 + 18000
    fire.rescue(...truck)
    assert.equal(account.data.balance, sum)
    assert.deepEqual(reload().data, account.data)
  }
})
test('release, range and obstruction stop water consumption, depletion resumes after refilling', () => {
  const { fire } = setup()
  const job = fire.jobs[2],
    truck = xy(job.at)
  fire.start(job)
  fire.deploy(...truck, 0)
  fire.advance(1, ...truck, true)
  fire.advance(3, ...truck, false)
  fire.advance(1, ...truck, true, false)
  fire.advance(4, 0, 0, true)
  assert.equal(fire.current.water, 330)
  assert(!fire.current.spraying)
  for (let i = 0; i < 110; i++) fire.advance(0.1, ...truck, true)
  assert(fire.current.refilling)
  fire.advance(1, ...truck, true)
  fire.advance(2, ...truck, false)
  assert.equal(fire.current.water, 120)
  fire.advance(2, ...truck, true)
  assert(!fire.current.refilling)
  fire.advance(6, ...truck, true)
  assert.equal(fire.current.phase, 'rescue')
})
test('cancel resets all phases including a partially cleared incident without pay', () => {
  const { fire, account } = setup()
  const job = fire.jobs[1]
  for (const phase of ['drive', 'fire', 'rescue']) {
    fire.start(job)
    if (phase !== 'drive') fire.deploy(...xy(job.at), 0)
    if (phase === 'rescue') {
      fire.advance(11, ...xy(job.at), true)
      fire.rescue(...xy(job.people[0]))
      assert.equal(fire.current.saved, 1)
    }
    fire.cancel()
    assert.equal(fire.current, null)
    assert.equal(account.data.count, 0)
  }
})
test('late response reduces bonuses but still pays for rescue', () => {
  const job = calls[0]
  assert.equal(firePay(job, 35, 95).total, 60000)
  assert.equal(firePay(job, 36, 95).total, 48000)
  assert.equal(firePay(job, 36, 96).total, 42000)
  const { fire } = setup()
  const site = fire.jobs[0]
  fire.start(site)
  fire.advance(96, 0, 0, false)
  fire.deploy(...xy(site.at), 0)
  fire.advance(7, ...xy(site.at), true)
  assert.equal(fire.rescue(...xy(site.people[0])).stars, 3)
})
test('wallet checks plan, time, rescues and wage, preserving invalid saves', () => {
  const { account, reload, map } = setup()
  const receipt = {
    kind: 'fire',
    plan: 1,
    job: 1,
    response: 32,
    seconds: 58,
    saved: 2,
    ...firePay(calls[1], 32, 58),
  }
  account.credit(receipt)
  for (const change of [
    { plan: 2 },
    { job: '1' },
    { job: 4 },
    { saved: 1 },
    { response: -1 },
    { seconds: 41 },
    { total: 9 },
    { stars: 4 },
    { rescue: 0 },
  ]) {
    const bad = { ...receipt, ...change }
    assert.throws(() => account.credit(bad))
    const raw = JSON.stringify({ ...account.data, history: [bad] })
    map.set(walletKey, raw)
    const restored = reload()
    assert.equal(restored.saved, false)
    restored.credit(receipt)
    assert.equal(map.get(walletKey), raw)
  }
})
