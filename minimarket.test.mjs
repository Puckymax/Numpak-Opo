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

import { minimarket } from './src/minimarket.mjs'
const site = () => minimarket(() => [44, -20, 0.8, 0.6])
test('Pintu otomatis membuka dari dua sisi dan menunggu pemain keluar', () => {
  const m = site()
  for (const side of [-1, 1]) {
    assert(m.door(...m.at(0, 0), 0.29))
    m.advance(0.5, ...m.at(0, side * 2))
    assert(!m.door(...m.at(0, 0), 0.29))
    m.advance(2, ...m.at(0.9, 0))
    assert.equal(m.opening, 1)
    m.advance(0.4, ...m.at(0, side * 3))
    assert.equal(m.opening, 1)
    m.advance(1, ...m.at(0, side * 4))
  }
  assert.equal(m.opening, 0)
})
test('Tiga pelanggan menjaga jarak, mengantre dan mengalah', () => {
  const m = site()
  for (let i = 0; i < 3200; i++) {
    m.advance(0.01, ...m.at(0, 1))
    const [a, b] = m.visitors
    assert(Math.hypot(a.u - b.u, a.d - b.d) > 1)
    for (const v of m.visitors) assert(Math.abs(v.u) > 2.8 && v.d >= 2 && v.d < 8)
  }
  for (let i = 0; i < 750; i++) {
    m.advance(0.01, ...m.at(4.2, 2.47))
    assert(!m.occupied(...m.at(4.2, 2.47), 0.29))
  }
})
test('Kasir hanya di dalam toko dan tiga zona barang terpisah', () => {
  const m = site()
  for (const [i, p] of [
    [0, [0, 7.4]],
    [1, [-0.5, 5]],
    [2, [0.5, 5]],
  ])
    assert.equal(m.action(...m.at(...p)).section, i)
  assert.equal(m.action(...m.at(1.4, 2)).type, 'checkout')
  assert(!m.action(...m.at(3, -0.2)))
})

test('Pembeli di lorong kiri tetap berjalan ketika jalur kasir terhalang', () => {
  const m = site()
  for (let i = 0; i < 820; i++) m.advance(0.01, ...m.at(4.2, 2.47))
  assert(m.visitors[0].u < 3.51)
  assert(m.visitors[2].d > 7.39)
  const before = m.visitors[0].u
  m.advance(0.1, ...m.at(0, 1))
  assert(m.visitors[0].u > before && m.visitors[0].u < before + 0.1)
})
