import assert from 'node:assert/strict'
import test from 'node:test'
import { wallet, walletKey } from './src/economy.mjs'
import { bill, goods } from './src/groceries.mjs'
import { freightPay, hauls } from './src/freight.mjs'

function setup() {
  const store = new Map()
  const db = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  const load = () => wallet([], db, () => 22000)
  const work = freightPay(hauls[0], 100, 0)
  return { store, load, work }
}
test('Belanja v5 terpisah dari makanan, karier, hadiah dan garasi', () => {
  const { load, work } = setup()
  const a = load()
  a.credit(work)
  a.purchase(4)
  a.equip(4)
  a.claimDaily()
  assert.equal(a.buyMeal(3, 0), 'bought')
  const old = a.data,
    other = load()
  assert.equal(a.checkout({ tea: 2, bread: 1 }, 0), 'bought')
  assert.equal(other.checkout({ milk: 1 }, 0), 'stale')
  assert.equal(other.checkout({ bread: 1 }, 3), 'bought')
  assert.deepEqual(load().data, { ...old, balance: old.balance - 19000, groceries: { tea: 2, bread: 2 } })
  a.credit(work)
  assert.equal(load().daily.income, 140000)
  assert.equal(load().buyMeal(1, 1), 'bought')
  assert.equal(load().saved, true)
})
test('Struk dihitung dari SKU, tolak jumlah salah, saldo kurang dan bayar ulang', () => {
  const { store, load, work } = setup()
  const a = load()
  for (const x of [
    {},
    null,
    [],
    { unknown: 1 },
    { tea: 0 },
    { water: 1.1 },
    { bread: 13 },
    { tea: 1, milk: 12 },
    { milk: -1 },
    { tea: '1' },
  ])
    assert.equal(a.checkout(x, 0), 'invalid')
  assert.equal(a.checkout({ milk: 1 }, 0), 'funds')
  assert.equal(store.size, 0)
  a.credit(work)
  const cart = Object.fromEntries(goods.map((g) => [g.sku, 1]))
  assert.deepEqual(bill(cart), { count: 9, total: 57000 })
  assert.equal(a.checkout(cart, 0), 'bought')
  assert.equal(a.checkout(cart, 0), 'stale')
  assert.equal(a.checkout({ milk: 2 }, 9), 'bought')
  assert.equal(load().data.balance, 0)
})
test('Belanja tidak sah tidak menimpa simpanan', () => {
  const { store, load, work } = setup()
  const a = load()
  a.credit(work)
  for (const groceries of [null, [], { tea: 1 }, { tea: Number.MAX_SAFE_INTEGER }, { other: 1 }]) {
    const raw = JSON.stringify({ ...a.data, groceries })
    store.set(walletKey, raw)
    assert(!load().saved)
    assert.equal(store.get(walletKey), raw)
  }
})
