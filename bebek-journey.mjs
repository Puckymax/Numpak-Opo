import assert from 'node:assert/strict'
import { freightPay, hauls } from './src/freight.mjs'

export async function bebekJourney(p, shots, touch) {
  await p.addStyleTag({ content: '*{transition:none!important}' })
  const click = async (selector, key) => {
    if (touch) await p.tap(selector)
    else if (key) await p.keyboard.press(key)
    else await p.click(selector)
  }
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const step = () => p.evaluate(() => journey.step(0.1))
  const wallet = () => p.evaluate(() => journey.trips.account.data)
  const seat = () => p.evaluate(() => journey.seat())
  const work = () => click('#work', '4')
  const serve = () => click('#fare', 'b')
  const reach = async () => {
    const arrival = await p.evaluate(() => journey.cycleJob())
    assert.equal(arrival.velocity, 0)
    assert(await p.locator('#fare.ready').count())
    await serve()
    await step()
  }
  async function start(ojek, name = 'Motor Bebek') {
    console.log(ojek ? 'Ojek' : 'Kurir', name)
    await work()
    await click(ojek ? '#jobOjek' : '#jobCourier')
    assert((await p.innerText('.walletCard')).includes(name))
    if (ojek) await click('[data-order="1"]')
    else {
      await click('[data-route-id="3"]')
      await click('#routeGo')
    }
    await step()
    assert.equal(await p.innerText('#current').then((v) => v.trim()), name)
    const state = await seat()
    assert.equal(state.bike, name === 'Motor Bebek' ? 12 : 1)
    assert(state.mounted && !state.pillion && state.cargo === !ojek)
    assert.match(await p.innerText('#fuel'), /Dinas/)
  }
  const cancel = async (ojek) => {
    await work()
    await click(ojek ? '#cancelOrder' : '#routeBack')
    await click(ojek ? '#cancelOrder' : '#abortRoute')
    await step()
    assert(!(await seat()).mounted)
  }
  // Test free mode, with a direct switch from the default loan scooter.
  await start(false, 'Motor Matic')
  await cancel(false)
  await click('#garage', 'g')
  await click('[data-car="12"]')
  await step()
  await start(true)
  await reach()
  assert((await seat()).pillion)
  await cancel(true)
  assert.equal((await wallet()).balance, 0)
  // The same model can be bought and used for a shift on an empty tank.
  await p.evaluate(
    (pay) => {
      const a = journey.trips.account
      a.credit(pay)
      a.credit(pay)
    },
    freightPay(hauls[0], 100, 0),
  )
  await click('#garage', 'g')
  console.log('Dealer')
  await click('[data-lot=dealer]')
  await click('[data-car="12"]')
  assert.match(await p.innerText('#lotSpecs'), /95\.000/)
  await click('#choose')
  await click('#buy')
  await click('#choose')
  await step()
  assert.equal((await wallet()).garage.active, 12)
  assert.equal((await wallet()).balance, 45000)
  await p.evaluate(() => journey.trips.account.consumeFuel(12, 4200))
  await step()
  assert.match(await p.innerText('#fuel'), /Habis/)
  const before = await wallet()
  await start(true)
  await reach()
  assert((await seat()).pillion)
  await p.evaluate(() => journey.orbit(-1.31, 0.09, 0.75))
  await shot('boncengan')
  await click('#cam', 'c')
  await step()
  assert(!(await seat()).riderVisible)
  await click('#cam', 'c')
  await step()
  assert((await seat()).riderVisible)
  await reach()
  assert(!(await seat()).mounted)
  const first = await wallet()
  assert.equal(first.history[0].kind, 'ojek')
  assert.equal(first.balance, before.balance + first.history[0].total)
  await click('#keepDriving')
  await step()
  assert.match(await p.innerText('#fuel'), /Habis/)
  await start(false)
  await reach()
  await cancel(false)
  assert.deepEqual(await wallet(), first)
  await start(false)
  await reach()
  for (let i = 3; i >= 1; i--) {
    const state = await seat()
    assert(state.cargo && !state.pillion && state.mounted)
    assert.equal(state.packages, i)
    if (i === 3) {
      await p.evaluate(() => journey.orbit(1.04, 0.125, 0.8))
      await shot('paket')
    }
    await reach()
  }
  assert(!(await seat()).mounted)
  const saved = await wallet()
  const slip = saved.history[0]
  assert.equal(slip.kind, 'courier')
  assert.equal(saved.balance, first.balance + slip.total)
  assert.deepEqual(slip.conditions, [100, 100, 100])
  assert.deepEqual(saved.fuel, before.fuel)
  await shot('struk-kurir')
  await click('#freeRide')
  await step()
  // Use a real transaction to refill the 4.2 L tank before returning home.
  await p.evaluate(() => {
    const j = journey,
      s = j.world.spbu
    j.spawn(...s.at(-1.55, 0), s.b, -s.a)
    j.step(0.16)
  })
  await click('#fuel', '7')
  assert.deepEqual(await p.locator('[data-grade]').evaluateAll((list) => list.map((b) => b.dataset.grade)), [
    'ron90',
    'ron92',
  ])
  await click('[data-ml="full"]')
  assert.equal(await p.innerText('#volume'), '4,2 L')
  await click('#fillFuel')
  await p.evaluate(() => journey.step(2))
  assert((await seat()).open && !(await seat()).riderVisible)
  await shot('isi-bbm')
  await click('#fuelProgress button')
  await step()
  assert(!(await seat()).open && (await seat()).riderVisible)
  assert.deepEqual(await wallet(), saved)
  await click('#fuel', '7')
  await click('[data-ml="full"]')
  await click('#fillFuel')
  await p.evaluate(() => journey.step(2))
  await p.evaluate(() => journey.step(2.1))
  assert(!(await seat()).open && (await seat()).riderVisible)
  const refilled = await wallet()
  assert.equal(refilled.fuel.tanks[12], 4200)
  assert.equal(refilled.balance, saved.balance - 42000)
  await click('#fuelLeave')
  console.log('Isi BBM', refilled.fuel.tanks[12])
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, null, { polling: 200 })
  assert.deepEqual(await wallet(), refilled)
  assert.equal((await seat()).bike, 12)
  assert(!(await seat()).mounted)
  console.log(
    'Laras 110 • bebas, dealer, ojek, kurir, batal, simpan ulang',
    first.history[0].total,
    slip.total,
    saved.balance,
  )
}
