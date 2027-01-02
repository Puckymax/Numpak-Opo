import test from 'node:test'
import assert from 'node:assert/strict'
import {
  contracts,
  guidance,
  operatorService,
  actionTime,
  clearance,
  validOperatorReceipt,
  wages,
  padPoint,
} from './src/operator.mjs'
import { calls, firePay } from './src/fire.mjs'
import { wallet, walletKey } from './src/economy.mjs'

function storage() {
  const map = new Map()
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
}

function cycle(op, job) {
  const dir = Math.sign(job.source)
  const move = (key, dt, q, j) => {
    assert.equal(guidance(op.current).key, key)
    op.advance(dt, q, j)
  }
  move(dir > 0 ? 'q' : 'e', 3, dir, 0)
  move('k', 1.5, 0, -1)
  assert(op.action())
  assert(!op.action())
  op.advance(actionTime, 0, 0)
  assert(op.current.full)
  op.advance(0.2, -dir, 0)
  assert.equal(op.current.yaw, job.source)
  move('j', 1.5, 0, 1)
  move(dir < 0 ? 'q' : 'e', 3, -dir, 0)
  assert(op.action())
  assert(!op.advance(0.5, 1, 1))
  return op.advance(actionTime - 0.5, 0, 0)
}

test('Each site pays once after the final pour and reloads through wallet v2', () => {
  const db = storage(),
    account = wallet([], db),
    op = operatorService(account)
  let sum = 0
  for (const job of contracts) {
    assert(op.start(job))
    assert(!op.start(contracts[1]))
    for (let i = 1; i < job.loads; i++) {
      assert.equal(cycle(op, job), undefined)
      assert.equal(account.data.balance, sum)
    }
    const slip = cycle(op, job)
    assert.equal(slip.stars, 5)
    sum += slip.total
    assert(!op.action())
    assert(!op.advance(1, 1, 1))
    assert.equal(wallet([], db).data.balance, sum)
    assert.equal(account.data.count, job.id + 1)
  }
  assert.equal(sum, 270000)
})

test('Low arm is locked, empty transfers cannot pay and cancellation clears a pending cycle', () => {
  const account = wallet([], storage()),
    op = operatorService(account)
  op.start(contracts[0])
  op.advance(2, -1, -1)
  assert.equal(op.current.lift, clearance)
  assert(!op.action())
  op.advance(2, 1, 0)
  op.advance(2, 0, -1)
  assert(op.action())
  op.cancel()
  op.advance(5, 0, 0)
  assert.equal(account.data.balance, 0)
  assert(op.start(contracts[0]))
  cycle(op, contracts[0])
  op.cancel()
  assert.equal(account.data.count, 0)
  assert(!op.start({ ...contracts[0] }))
})

test('Late or inaccurate contracts keep base pay, and invalid receipts cannot overwrite saves', () => {
  const job = contracts[0],
    db = storage(),
    account = wallet([], db)
  const good = wages(job, job.limit, 0)
  assert.equal(good.total, 70000)
  assert.equal(wages(job, job.limit + 1, 0).stars, 4)
  assert.equal(wages(job, 99, 1).total, 50000)
  assert.equal(wages(job, 39, 4).stars, 4)
  account.credit(good)
  const snapshot = db.getItem(walletKey)
  for (const change of [
    { plan: 2 },
    { job: 3 },
    { loads: 1 },
    { seconds: 1 },
    { misses: -1 },
    { stars: 1 },
    { total: 90000 },
    { accuracy: 1 },
  ]) {
    const bad = { ...good, ...change }
    assert(!validOperatorReceipt(bad))
    assert.throws(() => account.credit(bad))
    assert.equal(db.getItem(walletKey), snapshot)
  }
})

test('Machine limits keep the heap and bin separate, and key mistakes cost the accuracy bonus', () => {
  const account = wallet([], storage()),
    op = operatorService(account)
  for (const job of contracts) {
    const [x, z] = padPoint(job.source),
      [u, v] = padPoint(job.bin)
    assert(Math.hypot(x - u, z - v) > 7)
    op.start(job)
    assert(!op.action())
    for (let i = 1; i < job.loads; i++) cycle(op, job)
    const slip = cycle(op, job)
    assert.equal(slip.accuracy, 0)
    assert.equal(slip.misses, 1)
  }
})

test('Operator earnings preserve a 4F wallet and the five most recent payments across reloads', () => {
  const db = storage()
  const old = wallet([], db)
  for (const [job, call] of calls.entries()) {
    old.credit({
      kind: 'fire',
      plan: 1,
      job,
      response: 20,
      seconds: 50,
      saved: call.residents,
      ...firePay(call, 20, 50),
    })
  }
  assert.equal(old.data.balance, 245000)
  const op = operatorService(wallet([], db))
  for (const job of contracts) {
    assert(op.start(job))
    for (let i = 0; i < job.loads; i++) cycle(op, job)
  }
  const restored = wallet([], db)
  assert(restored.saved)
  const { balance, count, stars, history } = restored.data
  assert.deepEqual([balance, count, stars], [515000, 6, 30])
  assert.deepEqual(
    history.map(({ kind, job }) => [kind, job]),
    [
      ['operator', 2],
      ['operator', 1],
      ['operator', 0],
      ['fire', 2],
      ['fire', 1],
    ],
  )
  history[0].volume++
  const corrupted = JSON.stringify(restored.data)
  db.setItem(walletKey, corrupted)
  const offline = wallet([], db)
  assert(!offline.saved)
  offline.credit(wages(contracts[0], 20, 0))
  assert.equal(db.getItem(walletKey), corrupted)
})
