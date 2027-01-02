import {fuelCost,initialFuel,level,quoteFuel,specs} from './fuel.mjs'
import { bill, basketLimit } from './groceries.mjs'
import { menu, mealCost } from './warung.mjs'
import { initialGarage, owns, prices, spent, validGarage, validId } from './dealer.mjs'
import { available, recordDaily, soloDay, today, validDaily } from './daily.mjs'
import { validFreightReceipt } from './freight.mjs'
import { validOperatorReceipt } from './operator.mjs'
import { validFireReceipt } from './fire.mjs'
import { validCourierReceipt } from './courier.mjs'
import { orders } from './ojek-routes.mjs'
import { validRailReceipt, maxRailIncome } from './rail-duty.mjs'
import { validShift } from './shift.mjs'
// Prices are game rules, independent of actual local fares.
export const legacyKey = 'numpak-opo:dompet:v1'
export const previousKey = 'numpak-opo:dompet:v2'
export const dailyKey = 'numpak-opo:dompet:v3'
export const garageKey = 'numpak-opo:dompet:v4'
export const walletKey = 'numpak-opo:dompet:v5'
const whole = (n) => Number.isSafeInteger(n) && n >= 0
const formatter = new Intl.NumberFormat('id-ID')
export const rupiah = (amount) => 'Rp' + formatter.format(amount)
export const fare = (meters) => 5000 + 500 * Math.round(meters / 25)

export function quote(mainAt, from, to) {
  let meters = 0
  let [x, z] = mainAt(from, -2.05)
  for (let at = from; at < to;) {
    at = Math.min(to, at + 5)
    const [u, v] = mainAt(at, -2.05)
    meters += Math.hypot(u - x, v - z)
    x = u
    z = v
  }
  meters = Math.round(meters)
  return { meters, price: fare(meters) }
}

// The meter records service quality, never increases the agreed price.
export function meter(job) {
  let distance = 0,
    impacts = 0,
    last = -Infinity
  return {
    move(meters) {
      distance += meters
    },
    impact(speed, time) {
      if (Math.abs(speed) >= 2 && time - last >= 2) {
        last = time
        impacts++
      }
    },
    receipt() {
      const detour = distance > job.meters * 1.35
      const stars = Math.max(1, 5 - impacts - Number(detour))
      const tip = stars === 5 ? 2000 : stars === 4 ? 1000 : 0
      return { job: job.id, price: job.price, tip, stars, impacts, detour }
    },
  }
}

const verifiers = new Map([
  ['bst', validShift],
  ['rail', validRailReceipt],
  ['courier', validCourierReceipt],
  ['fire', validFireReceipt],
  ['operator', validOperatorReceipt],
  ['freight', validFreightReceipt],
])

function valid(data, jobs, legacy = false) {
  if (
    !data ||
    !whole(data.balance) ||
    !whole(data.count) ||
    !whole(data.stars) ||
    data.stars < data.count ||
    data.stars > 5 * data.count ||
    !Array.isArray(data.history) ||
    data.history.length !== Math.min(data.count, 5)
  )
    return false
  let amount = 0,
    stars = 0
  for (const item of data.history) {
    const verify = !legacy && verifiers.get(item?.kind)
    if (verify) {
      if (!verify(item)) return false
      amount += item.total
      stars += item.stars
      continue
    }
    const ojek = !legacy && item?.kind === 'ojek'
    if (
      !item ||
      (!legacy && !ojek && item.kind !== 'becak') ||
      !whole(item.job) ||
      (ojek
        ? orders[item.job]?.price !== item.price || item.total !== item.price + item.tip
        : !jobs[item.job]) ||
      !whole(item.price) ||
      item.price < 5000 ||
      item.price > 50000 ||
      item.price % 500 !== 0 ||
      !whole(item.impacts) ||
      typeof item.detour !== 'boolean' ||
      item.stars !== Math.max(1, 5 - item.impacts - Number(item.detour)) ||
      item.tip !== (item.stars === 5 ? 2000 : item.stars === 4 ? 1000 : 0)
    )
      return false
    amount += item.price + item.tip
    stars += item.stars
  }
  if (data.garage !== undefined && !validGarage(data.garage)) return false
  const shopping = bill(data.groceries === undefined ? {} : data.groceries)
  if (!shopping) return false
  const gross = fuelCost(data.fuel) + shopping.total + data.balance + spent(data.garage ?? initialGarage) + mealCost(data.meals)
  if (!whole(gross)) return false
  const earnings = gross - (data.daily?.paid ?? 0)
  if (!whole(earnings)) return false
  if (data.daily !== undefined && !validDaily(data.daily, data.count, earnings)) return false
  const earlier = data.count - data.history.length
  return (
    earnings >= amount &&
    earnings <= amount + earlier * (legacy ? 55000 : maxRailIncome) &&
    data.stars >= stars + earlier &&
    data.stars <= stars + earlier * 5
  )
}

// Keep the game playable without storage. Do not overwrite unreadable saves.
export function wallet(jobs, storage, day = soloDay) {
  let data = { balance: 0, count: 0, stars: 0, history: [] }
  let saved = false
  function read() {
    const raw = storage.getItem(walletKey)
    if (raw === null) {
      const v4 = storage.getItem(garageKey)
      const v3 = v4 ?? storage.getItem(dailyKey)
      const v2 = v3 ?? storage.getItem(previousKey)
      const previous = v2 ?? storage.getItem(legacyKey)
      if (previous === null) return data
      const old = JSON.parse(previous)
      const legacy = v2 === null
      if (old?.fuel !== undefined || old?.groceries !== undefined || old?.meals !== undefined || (v4 === null && old?.garage !== undefined) || (v3 === null && old?.daily !== undefined) || !valid(old, jobs, legacy)) throw Error('Invalid legacy wallet')
      // Untimed receipts from earlier versions are never replayed as today's work.
      data = legacy ? { ...old, history: old.history.map((item) => ({ ...item, kind: 'becak' })) } : old
      storage.setItem(walletKey, JSON.stringify(data))
      return data
    }
    const value = JSON.parse(raw)
    if (!valid(value, jobs)) throw Error('Invalid wallet')
    return value
  }
  try {
    storage ??= globalThis.localStorage
    data = read()
    saved = true
  } catch {
    saved = false
  }
  function refresh() {
    if (!saved) return
    try {
      data = read()
    } catch {
      saved = false
    }
  }
  function save(next) {
    data = next
    if (!saved) return
    try {
      storage.setItem(walletKey, JSON.stringify(data))
    } catch {
      saved = false
    }
  }
  return {
    get garage() {
      return data.garage ?? initialGarage
    },
    consumeFuel(id, ml) {
      if (!whole(id) || !specs[id] || !whole(ml) || !ml) return
      refresh()
      const fuel = data.fuel ?? initialFuel()
      const tanks = { ...fuel.tanks, [id]: Math.max(0, level(fuel,id) - ml) }
      save({ ...data, fuel: { ...fuel, tanks } })
    },
    refuel(id, grade, ml, expected, serial) {
      refresh()
      const fuel = data.fuel ?? initialFuel()
      if (fuel.serial !== serial || level(fuel,id) !== expected) return 'stale'
      const cost = quoteFuel(id,expected,grade,ml)
      if (cost === null) return 'invalid'
      if (data.balance < cost) return 'funds'
      const tanks = { ...fuel.tanks, [id]: expected + ml }
      const sold = { ...fuel.sold }
      if (cost) sold[grade] = (sold[grade] ?? 0) + ml
      const next = { plan: 1, serial: serial + 1, tanks, sold }
      if (!whole(fuelCost(next))) return 'invalid'
      save({ ...data, balance: data.balance-cost, fuel: next })
      return 'bought'
    },
    checkout(cart, expectedCount) {
      refresh()
      const order = bill(cart)
      if (!order?.count || order.count > basketLimit) return 'invalid'
      const groceries = { ...data.groceries }
      if (bill(groceries).count !== expectedCount) return 'stale'
      if (data.balance < order.total) return 'funds'
      for (const [sku, qty] of Object.entries(cart)) groceries[sku] = (groceries[sku] ?? 0) + qty
      save({ ...data, balance: data.balance - order.total, groceries })
      return 'bought'
    },
    buyMeal(id, expectedOrders) {
      refresh()
      if (!whole(id) || !menu[id]) return 'invalid'
      const meals = data.meals?.slice() ?? menu.map(() => 0)
      if (meals.reduce((sum,n) => sum+n,0) !== expectedOrders) return 'stale'
      if (data.balance < menu[id].price) return 'funds'
      meals[id]++
      save({ ...data, balance: data.balance - menu[id].price, meals })
      return 'bought'
    },
    purchase(id) {
      refresh()
      if (!validId(id)) return 'invalid'
      const garage = data.garage ?? initialGarage
      if (owns(garage, id)) return 'owned'
      if (prices[id] > data.balance) return 'funds'
      // A purchase never changes income, service ratings or the five work receipts.
      save({ ...data, balance: data.balance - prices[id], garage: { ...garage, bought: [...garage.bought, id] } })
      return 'bought'
    },
    equip(id) {
      refresh()
      const garage = data.garage ?? initialGarage
      // null selects free play. Service vehicles never enter the private collection.
      if (id !== null && (!validId(id) || !owns(garage, id))) return false
      if (garage.active !== id) save({ ...data, garage: { ...garage, active: id } })
      return true
    },
    get daily() {
      return today(data.daily, day())
    },
    refresh,
    claimDaily() {
      refresh()
      const d = today(data.daily, day())
      const amount = available(d)
      if (!amount) return 0
      save({ ...data, balance: data.balance + amount, daily: { ...d, paid: d.paid + amount } })
      return amount
    },
    get data() {
      return data
    },
    get saved() {
      return saved
    },
    credit(receipt) {
      const entry = { kind: 'becak', ...receipt }
      const income = entry.kind === 'becak' ? entry.price + entry.tip : entry.total
      if (!valid({ balance: income, count: 1, stars: entry.stars, history: [entry] }, jobs))
        throw Error('Invalid receipt')
      refresh()
      save({
        ...data,
        balance: data.balance + income,
        count: data.count + 1,
        stars: data.stars + receipt.stars,
        history: [entry, ...data.history].slice(0, 5),
        daily: recordDaily(data.daily, day(), entry.kind, income),
      })
    },
  }
}
