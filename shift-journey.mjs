import assert from 'node:assert/strict'
import { legacyKey, walletKey } from './src/economy.mjs'

const oldJob = { job: 2, price: 8000, tip: 2000, stars: 5, impacts: 0, detour: false }
const legacy = { balance: 10000, count: 1, stars: 5, history: [oldJob] }
export async function seedWallet(page) {
  await page.addInitScript(
    ([key, json]) => {
      if (!sessionStorage.seeded) {
        localStorage.setItem(key, json)
        sessionStorage.seeded = 'yes'
      }
    },
    [legacyKey, JSON.stringify(legacy)],
  )
}

export async function shiftJourney(p, screenshots) {
  const click = (selector) => p.locator(selector).click({ timeout: 15000 })
  const press = (key) => p.keyboard.press(key)
  const step = (seconds) => p.evaluate((t) => journey.step(t), seconds)
  const wallet = () => p.evaluate(() => journey.trips.account.data)
  const stored = (key) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const shot = async (name) => {
    if (!screenshots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  await p.addStyleTag({ content: '* { transition:none !important }' })
  const migrated = { ...legacy, history: [{ ...oldJob, kind: 'becak' }] }
  assert.deepEqual(await wallet(), migrated)
  assert.deepEqual(await stored(walletKey), migrated)
  await press('4')
  await click('#jobBST')
  await shot('shift')
  assert.match(await p.innerText('.shiftHero'), /4:30/)
  await click('#shiftGo')
  await step(0.1)
  assert.match(await p.innerText('#shiftData'), /2 penumpang/, await p.innerText('#notice'))
  await p.keyboard.down('w')
  await step(16)
  await shot('kabin')
  await press('c')
  await press('c')
  await step(4)
  await shot('jalan')
  // Run all actors including lights and traffic. Stop before the final exchange.
  const arrive = () =>
    p.evaluate(() => {
      const { bus, traffic } = journey
      const sample = traffic.find((car) => car !== bus.car && car.spd > 0 && !car.rank)
      const start = sample.X
      for (let i = 0; i < 900 && bus.next; i++) journey.step(1)
      const { seconds, stops, allowance, impacts, hardBrakes, passengers } = bus.shift
      return {
        seconds,
        stops,
        allowance,
        impacts,
        hardBrakes,
        passengers,
        moving: sample.X !== start,
        station: bus.current?.name,
        x: bus.car.X,
      }
    })
  const route = await arrive()
  console.log('Gladag', route)
  assert.equal(route.station, 'Gladag')
  assert(route.moving)
  assert.deepEqual(
    route.stops.map((s) => s.index),
    [0, 1, 2, 3, 4],
  )
  assert.equal(route.passengers, 6)
  assert.equal(route.impacts + route.hardBrakes, 0)
  assert(route.allowance > 0 && route.seconds - route.allowance >= 200)
  assert(route.seconds + 5 <= 270 + route.allowance)
  await p.keyboard.up('w')
  await step(3.8)
  assert.deepEqual(await wallet(), migrated)
  await shot('gladag')
  await step(1.2)
  const paid = await wallet()
  console.log(paid)
  assert.equal(paid.balance, 65000)
  assert.equal(paid.count, 2)
  assert.equal(paid.history[0].total, 55000)
  assert.deepEqual(paid.history[1], migrated.history[0])
  await shot('gaji')
  await click('#shiftHistory')
  assert.match(await p.innerText('.offers'), /BST 01[\s\S]*Pasar Pon/)
  await shot('riwayat')
  await click('#reportBack')
  await click('#shiftExit')
  assert((await step(1)).walking)
  assert.deepEqual(await wallet(), paid)
  assert.deepEqual(await stored(legacyKey), legacy)
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await wallet(), paid)
}
