import test from 'node:test'
import assert from 'node:assert/strict'
import { solarClock } from './src/solar.mjs'
import { available, complete, professions, soloDay, streakPay } from './src/daily.mjs'
import { wallet, walletKey, previousKey } from './src/economy.mjs'
import { shiftPay } from './src/shift.mjs'
import { railPay } from './src/rail-duty.mjs'
import { calls, firePay } from './src/fire.mjs'
import { contracts, wages } from './src/operator.mjs'
import { hauls, freightPay, freightService } from './src/freight.mjs'

const bus = {
  kind: 'bst',
  plan: 1,
  passengers: 6,
  skipped: [],
  impacts: 0,
  hardBrakes: 0,
  seconds: 210,
  allowance: 0,
  deadline: 270,
}
const receipts = [
  { kind: 'becak', job: 0, price: 8000, tip: 2000, stars: 5, detour: false, impacts: 0 },
  { ...bus, ...shiftPay(bus) },
  { kind: 'rail', plan: 1, code: 'city', seconds: 550, emergency: 0, ...railPay('city', 550, 0) },
  { kind: 'ojek', job: 0, price: 8000, tip: 2000, total: 10000, stars: 5, detour: false, impacts: 0 },
  { kind: 'courier', plan: 1, job: 0, conditions: [100], base: 6500, bonus: 2000, stars: 5, total: 8500 },
  {
    kind: 'fire',
    plan: 1,
    job: 0,
    response: 20,
    seconds: 50,
    saved: calls[0].residents,
    ...firePay(calls[0], 20, 50),
  },
  wages(contracts[0], 23, 0),
  freightPay(hauls[0], 100, 0),
]
function setup() {
  const map = new Map()
  const db = { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }
  let day = 20000
  return { map, db, load: () => wallet([{}], db, () => day), advance: (n = 1) => (day += n) }
}
function finish(account) {
  for (const receipt of receipts.slice(0, 3)) account.credit(receipt)
}
test('Solo midnight is independent of browser time zone, including New Year', () => {
  const midnight = Date.parse('2027-01-01T00:00:00+07:00')
  assert.equal(soloDay(midnight) - soloDay(midnight - 1), 1)
  assert.equal(soloDay(midnight + 86399999), soloDay(midnight))
})
test('all eight validated receipts pay one stamp each, keep latest five and never rate bonuses', () => {
  const { load } = setup()
  const a = load()
  for (const r of receipts) a.credit(r)
  assert.deepEqual(a.daily.kinds, Object.keys(professions))
  assert.equal(a.daily.income, a.data.balance)
  const { history, balance, stars, count } = a.data
  assert.equal(history.length, 5)
  assert.equal(a.claimDaily(), 40000)
  assert.equal(a.claimDaily(), 0)
  const b = load()
  assert(b.saved)
  assert.equal(b.daily.income, balance)
  assert.equal(b.data.balance, balance + 40000)
  assert.deepEqual([b.data.history, b.data.stars, b.data.count], [history, stars, count])
  assert.equal(b.claimDaily(), 0)
})
test('repeating only one job does not satisfy variety, partial claims survive reload and stale tabs', () => {
  const { load } = setup()
  const a = load(),
    b = load()
  a.credit(receipts[2])
  assert.equal(b.claimDaily(), 2500)
  assert.equal(a.claimDaily(), 0)
  a.credit(receipts[2])
  assert.equal(available(a.daily), 0)
  assert(!complete(a.daily))
  b.credit(receipts[0])
  a.credit(receipts[1])
  assert.equal(b.claimDaily(), 25000)
  assert.equal(load().daily.streak, 1)
  assert.equal(a.claimDaily(), 0)
})
test('income must come from work, never a claim, and cancelled or invalid jobs cannot advance it', () => {
  const { load } = setup()
  const a = load()
  const freight = freightService(a)
  freight.start(hauls[0])
  freight.cancel()
  assert.equal(a.claimDaily(), 0)
  assert.throws(() => a.credit({ ...receipts[3], total: 100000 }))
  for (const i of [0, 3, 4, 5, 0]) a.credit(receipts[i])
  assert.equal(a.daily.income, 98500)
  assert.equal(a.claimDaily(), 10000)
  assert(!complete(a.daily))
  a.credit(receipts[0])
  assert.equal(a.claimDaily(), 20000)
  assert.equal(a.daily.streak, 1)
})
test('carry unclaimed amounts, cap the streak reward, reset after missing a day, ignore clock rollback', () => {
  const { load, advance } = setup()
  let due = 0
  for (let i = 1; i <= 9; i++) {
    const a = load()
    finish(a)
    a.credit(receipts[1])
    assert.equal(a.daily.streak, i)
    due += 27500 + Math.min((i - 1) * 5000, 30000)
    assert.equal(available(load().daily), due)
    advance()
  }
  assert.equal(streakPay(9), 30000)
  assert.equal(load().claimDaily(), due)
  assert.equal(load().daily.income, 0)
  advance()
  const a = load()
  assert.equal(a.daily.streak, 0)
  finish(a)
  assert.equal(a.claimDaily(), 27500)
  advance(-1)
  finish(a)
  assert.equal(a.claimDaily(), 0)
  advance()
  assert.equal(load().daily.streak, 1)
})
test('4H migrates once without replaying old receipts, bad saves remain untouched', () => {
  const { map, load } = setup()
  const saved = JSON.stringify({ balance: 10000, count: 1, stars: 5, history: [receipts[0]] })
  map.set(previousKey, saved)
  const a = load()
  assert.equal(a.data.balance, 10000)
  assert.equal(a.daily.income, 0)
  assert.equal(a.claimDaily(), 0)
  finish(a)
  assert.equal(load().claimDaily(), 27500)
  assert.equal(map.get(previousKey), saved)
  const broken = JSON.parse(map.get(walletKey))
  broken.daily.kinds.push('becak')
  const raw = JSON.stringify(broken)
  map.set(walletKey, raw)
  const b = load()
  assert(!b.saved)
  assert.equal(b.claimDaily(), 0)
  assert.equal(map.get(walletKey), raw)
})
test('storage unavailable keeps daily progress and claim local to this session', () => {
  const { db, load } = setup()
  db.setItem = () => {
    throw Error('quota')
  }
  const a = load()
  finish(a)
  assert(!a.saved)
  assert.equal(a.claimDaily(), 27500)
  assert.equal(a.claimDaily(), 0)
})

test('5A • visual midnight and reload leave the earned daily bonus and career intact', () => {
  const { db, load, advance } = setup()
  const account = load()
  finish(account)
  assert(account.equip(3))
  const earned = structuredClone(account.data)
  const clock = solarClock(db)
  assert(clock.set(1439, 120, earned.daily.day))
  clock.advance(1)
  clock.persist()
  assert.equal(solarClock(db).date.day, earned.daily.day + 1)
  const restored = load()
  assert.deepEqual(restored.data, earned)
  assert.equal(restored.daily.day, earned.daily.day)
  assert.equal(restored.claimDaily(), 27500)
  assert.equal(load().claimDaily(), 0)
  advance()
  assert.equal(load().daily.kinds.length, 0)
  assert.equal(solarClock(db).minute, 1)
})
