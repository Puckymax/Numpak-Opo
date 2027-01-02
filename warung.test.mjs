import assert from 'node:assert/strict'
import test from 'node:test'
import { garageKey, walletKey, wallet } from './src/economy.mjs'
import { menu, mealCost, customer, warungSite } from './src/warung.mjs'
import { freightPay, hauls } from './src/freight.mjs'

const order = freightPay(hauls[0], 100, 0)
function setup() {
  const store = new Map()
  const db = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  return { store, load: () => wallet([], db, () => 22000) }
}
test('Meals survive reload without altering jobs, garage or daily earnings after v4 migration', () => {
  const { store, load } = setup()
  const old = load()
  old.credit(order)
  old.purchase(4)
  old.equip(4)
  old.claimDaily()
  const raw = store.get(walletKey)
  store.clear()
  store.set(garageKey, raw)
  const account = load(),
    stale = load()
  assert.equal(account.buyMeal(0, 0), 'bought')
  assert.equal(stale.buyMeal(1, 0), 'stale')
  for (const i of [1, 2, 3]) assert.equal(load().buyMeal(i, i), 'bought')
  const result = load()
  assert.deepEqual(result.data, { ...old.data, meals: [1, 1, 1, 1], balance: old.data.balance - 30000 })
  assert.equal(store.get(garageKey), raw)
  assert.equal(result.claimDaily(), 0)
  result.credit(order)
  assert.equal(load().daily.income, 140000)
})
test('Exact payment, invalid menu, no overdraft and no double confirmation', () => {
  const { load, store } = setup()
  const a = load()
  for (const id of [-1, '3', null, 1.1, menu.length]) assert.equal(a.buyMeal(id, 0), 'invalid')
  assert.equal(a.buyMeal(0, 0), 'funds')
  assert.equal(store.size, 0)
  a.credit(order)
  for (let n = 0; n < 7; n++) assert.equal(a.buyMeal(1, n), 'bought')
  assert.equal(a.buyMeal(1, 6), 'stale')
  assert.equal(load().data.balance, 0)
  assert.equal(load().buyMeal(3, 7), 'funds')
})
test('Reject malformed spending, preserving the original save', () => {
  const { load, store } = setup()
  const a = load()
  a.credit(order)
  for (const meals of [
    [1, 0, 0, -1],
    [1, 0, 0, 0.5],
    [],
    null,
    [1, 1, 1, Number.MAX_SAFE_INTEGER],
    [1, 0, 0, 0],
  ]) {
    const raw = JSON.stringify({ ...a.data, meals })
    store.set(walletKey, raw)
    assert(!load().saved)
    assert.equal(store.get(walletKey), raw)
  }
  assert.equal(mealCost([1, 0, 0, 1]), 15000)
})
test('Angled entrance and counter stay aligned, never serve through walls', () => {
  const site = warungSite(() => [106, -42, 0.8, 0.6])
  for (const u of [-4, 0, 3])
    for (const d of [-2, 1, 5, 7, 10]) {
      const [x, z] = site.at(u, d)
      const [a, b] = site.local(x, z)
      assert(Math.hypot(a - u, b - d) < 1e-10)
      assert.equal(site.action(x, z)?.type === 'meal', u === 0 && d === 5)
    }
})
test('Customer crosses the doorway twice per visit without any jump', () => {
  let last = customer(0),
    crossings = 0
  for (let i = 1; i <= 4800; i++) {
    const p = customer(i / 100)
    assert(Math.abs(last.d - p.d) < 0.016 && Math.abs(last.turn - p.turn) < 0.05)
    if (last.d < 0 !== p.d < 0) crossings++
    last = p
  }
  assert.equal(crossings, 4)
})
test('A customer waits when the player blocks the doorway, then resumes at walking speed', () => {
  const site = warungSite(() => [106, -20, 0.8, 0.6])
  for (let i = 1; i <= 850; i++) {
    site.advance(i * 0.01, 0.01, ...site.at(-0.92, 0))
    assert(!site.occupied(...site.at(-0.92, 0), 0.29))
  }
  const before = site.visitor.d
  assert(!site.visitor.walk && before > -0.75 && before < -0.7)
  for (let i = 851; i <= 1000; i++) {
    site.advance(i * 0.01, 0.01, ...site.at(0, 0))
    assert(!site.occupied(...site.at(0, 0), 0.29))
  }
  assert(site.visitor.d > 0 && site.visitor.d - before < 2.26)
})
