import { lane, stationSite } from './src/spbu.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { wallet, walletKey } from './src/economy.mjs'
import { level, burn, quoteFuel, specs, fuelCost, fuelMeter, reserve } from './src/fuel.mjs'
import { hauls, freightPay } from './src/freight.mjs'
function setup() {
  const store = new Map()
  const db = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }
  const load = () => wallet([], db, () => 22000)
  return { store, load }
}
test('Pembelian BBM v5 menjaga misi, makanan, belanja dan simpanan garasi', () => {
  const { load } = setup(),
    a = load()
  a.credit(freightPay(hauls[0], 100, 0))
  a.purchase(4)
  a.equip(4)
  a.buyMeal(3, 0)
  a.checkout({ water: 1 }, 0)
  const old = a.data,
    b = load()
  assert.equal(a.refuel(1, 'ron90', 1500, 3000, 0), 'bought')
  assert.equal(b.refuel(1, 'ron90', 1500, 3000, 0), 'stale')
  assert.deepEqual(load().data, {
    ...old,
    balance: old.balance - 15000,
    fuel: { plan: 1, serial: 1, tanks: { 1: 4500 }, sold: { ron90: 1500 } },
  })
  b.consumeFuel(1, 100)
  assert.equal(level(load().data.fuel, 1), 4400)
  assert.equal(level(load().data.fuel, 0), 39000)
  assert.equal(a.refuel(1, 'ron92', 500, 4500, 1), 'stale')
  assert.equal(a.refuel(1, 'ron92', 600, 4400, 1), 'bought')
  assert.equal(fuelCost(load().data.fuel), 22800)
})
test('Larangan salah jenis, kelebihan isi dan saldo kurang', () => {
  const { load, store } = setup()
  for (const id of [3, 4, 9, -1, 15, '1']) assert.equal(quoteFuel(id, 0, 'ron90', 1), null)
  for (const id of [0, 1, 2, 5, 6, 7, 8, 10, 11, 12, 13]) {
    const s = specs[id],
      ml = s.capacity
    for (const n of [0, -1, 0.5, ml + 1, Infinity]) assert.equal(quoteFuel(id, 0, s.options[0], n), null)
    assert.equal(quoteFuel(id, 0, s.options[0] === 'solar' ? 'ron90' : 'solar', 500), null)
    assert.equal(load().refuel(id, s.options[0], 500, level(null, id), 0), 'funds')
  }
  assert.equal(store.size, 0)
})
test('Tangki kering dan bantuan darurat tanpa saldo, sekali per tangki kosong', () => {
  const { load } = setup(),
    a = load()
  const m = fuelMeter(a)
  m.move(1, 1, 4, 10)
  m.flush()
  assert(m.amount(1) < 3000)
  a.consumeFuel(1, 3000)
  assert.equal(m.amount(1), 0)
  assert.equal(a.refuel(1, 'aid', 5000, 0, 0), 'invalid')
  assert.equal(a.refuel(1, 'aid', reserve(1), 0, 0), 'bought')
  assert.equal(load().refuel(1, 'aid', reserve(1), 500, 1), 'invalid')
  assert.equal(level(load().data.fuel, 1), 500)
})
test('Beban, laju, akselerasi, hidraulik dan jarak mundur', () => {
  assert(burn(10, 1, 10, 10, 6) > burn(10, 1, 10, 10, 0))
  assert(burn(0, 1, 5, 10) > burn(0, 1, 10, 10))
  assert(burn(0, 1, 20, 20) > burn(0, 2, 10, 10))
  assert.equal(burn(1, 1, -5, -5), burn(1, 1, 5, 5))
  assert(burn(5, 1, 0, 0, 0, true) > 0)
  for (const id of [3, 4, 9]) assert.equal(burn(id, 2, 1, 2), 0)
})
test('Tolak ledger rusak tanpa menimpa saldo', () => {
  const { store, load } = setup()
  for (const fuel of [
    null,
    { plan: 1, serial: 0, sold: {}, tanks: { 1: 5001 } },
    { plan: 1, serial: 1, sold: { bad: 1 }, tanks: {} },
  ]) {
    const raw = JSON.stringify({ ...load().data, fuel })
    store.set(walletKey, raw)
    assert(!load().saved)
    assert.equal(store.get(walletKey), raw)
  }
})

test('Jalur 01 sejajar jalan, tolak pompa dari jalur sebelah dan arah terbalik', () => {
  const s = stationSite()
  for (const [u, d] of [
    [lane, 0],
    [lane, 11.4],
    [4, 0],
    [0.5, 6],
  ]) {
    const [x, z] = s.at(u, d)
    const [i, j] = s.local(x, z)
    assert(Math.hypot(i - u, j - d) < 1e-10)
    assert.equal(s.bay(x, z, s.yaw) === 'Isi BBM', d === 0 && u === lane)
    assert.notEqual(s.bay(x, z, s.yaw + Math.PI), 'Isi BBM')
  }
  s.obstacles.push([1.75, 0, 0.76, 3.14])
  assert(!s.blocked(...s.at(lane, 0), s.yaw, 4.3, 1.31))
  assert(s.blocked(...s.at(lane, 0), s.yaw + 1, 4.3, 1.31))
})

test('Konsumsi perjalanan sama pada 30 dan 120 langkah per detik, tersimpan saat pindah', () => {
  function travel(hz) {
    const { load } = setup(),
      account = load(),
      tank = fuelMeter(account)
    for (let i = 0; i < hz * 6; i++) tank.move(1, 1 / hz, 14, 14)
    assert(load().data.fuel.tanks[1] < 3000)
    const end = tank.amount(1)
    tank.move(7, 1 / hz, 12, 12, 5)
    assert.equal(load().data.fuel.tanks[1], end)
    tank.flush()
    const next = load().data
    tank.flush()
    assert.deepEqual(load().data, next)
    return end
  }
  assert.equal(travel(30), travel(120))
})
test('Pengisian pas sampai penuh, tolak pesanan lama bila tangki sudah berubah', () => {
  const { load } = setup(),
    a = load(),
    b = load()
  a.credit(freightPay(hauls[0], 100, 0))
  a.consumeFuel(1, 7)
  assert.equal(b.refuel(1, 'ron90', 2000, 3000, 0), 'stale')
  assert.equal(b.refuel(1, 'ron90', 2007, 2993, 0), 'bought')
  assert.equal(b.refuel(1, 'ron90', 1, 5000, 1), 'invalid')
  assert.equal(load().data.balance, 49930)
  assert.equal(load().data.fuel.tanks[1], 5000)
})
