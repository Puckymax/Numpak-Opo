import assert from 'node:assert/strict'
import test from 'node:test'
import { wallet, walletKey, dailyKey } from './src/economy.mjs'
import { prices, catalog, spent, owns, starter } from './src/dealer.mjs'
import { freightPay, hauls } from './src/freight.mjs'
function setup() {
  const map = new Map()
  const db = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
  return { map, db, load: () => wallet([{}], db, () => 22000) }
}
const delivery = freightPay(hauls[0], 100, 0)
test('free bicycle, insufficient balance, unknown IDs and non-owned equipment', () => {
  const { map, load } = setup()
  const a = load()
  assert(owns(a.garage, starter))
  assert.equal(a.garage.active, null)
  assert.equal(a.purchase(starter), 'owned')
  for (const id of [null, -1, 13, 1.2, '0', NaN]) assert.equal(a.purchase(id), 'invalid')
  assert.equal(a.purchase(0), 'funds')
  assert.equal(a.equip(0), false)
  assert.equal(map.size, 0)
  assert(a.equip(starter))
  assert.equal(load().garage.active, starter)
  assert(a.equip(null))
  assert.equal(load().garage.active, null)
})
test('v3 copy, bonus, exact payment, stale tab, reload and more work preserve totals', () => {
  const { map, load } = setup()
  const old = load()
  for (let i = 0; i < 3; i++)
    old.credit({ job: 0, price: 5500, tip: 2000, stars: 5, impacts: 0, detour: false })
  const raw = map.get(walletKey)
  map.clear()
  map.set(dailyKey, raw)
  const a = load(),
    b = load()
  assert.deepEqual(a.data, old.data)
  assert.equal(a.purchase(4), 'funds')
  assert.equal(a.claimDaily(), 2500)
  assert.equal(a.purchase(4), 'bought')
  assert.equal(b.purchase(4), 'owned')
  assert.equal(b.data.balance, 0)
  assert.equal(b.claimDaily(), 0)
  assert.deepEqual(b.daily.kinds, ['becak'])
  assert.equal(b.daily.income, 22500)
  assert.deepEqual(b.data.history, old.data.history)
  assert(a.equip(4))
  b.credit(delivery)
  const c = load()
  assert(c.saved)
  assert.equal(c.garage.active, 4)
  assert.equal(c.data.balance, delivery.total)
  assert.equal(c.data.count, 4)
  assert.equal(c.daily.income, 22500 + delivery.total)
  assert.equal(c.claimDaily(), 2500)
  assert.equal(map.get(dailyKey), raw)
})
test('all thirteen fleet entries can be equipped and expenses survive a full history', () => {
  const { load } = setup()
  const a = load()
  assert.equal(catalog.length, 13)
  for (let i = 0; i < 100; i++) a.credit(delivery)
  for (const id of catalog) {
    if (id !== starter) assert.equal(a.purchase(id), 'bought')
    assert(a.equip(id))
    assert.equal(load().garage.active, id)
  }
  const b = load()
  assert.equal(
    spent(b.garage),
    prices.reduce((n, p) => n + p, 0),
  )
  assert.equal(b.data.balance, 100 * delivery.total - spent(b.garage))
  assert.equal(b.data.history.length, 5)
})
test('corrupt collection and forged deductions do not overwrite stored data', () => {
  const { load, map } = setup()
  const a = load()
  a.credit(delivery)
  for (const [bought, active] of [
    [[4], 4],
    [[starter], 3],
    [[4, 4], null],
    [[13], null],
    [[], 0],
    [['4'], null],
  ]) {
    const raw = JSON.stringify({ ...a.data, garage: { plan: 1, bought, active } })
    map.set(walletKey, raw)
    const b = load()
    assert(!b.saved)
    b.equip(starter)
    assert.equal(map.get(walletKey), raw)
  }
})
test('storage quota keeps both the purchase and deduction together within the session', () => {
  const { db, load } = setup()
  const a = load()
  a.credit(delivery)
  db.setItem = () => {
    throw Error('quota')
  }
  assert.equal(a.purchase(4), 'bought')
  assert(!a.saved)
  assert.equal(a.data.balance, delivery.total - prices[4])
  assert(owns(a.garage, 4))
  assert.equal(load().data.balance, delivery.total)
  assert(!owns(load().garage, 4))
})
