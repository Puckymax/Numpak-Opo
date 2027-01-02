import assert from 'node:assert/strict'
import { freightPay, hauls } from './src/freight.mjs'
import { trailIndicator } from './src/sfx.mjs'

export async function trailJourney(p, shots, touch) {
  await p.addStyleTag({ content: '*{transition:none!important}' })
  const click = (id, key) => (touch ? p.tap(id) : key ? p.keyboard.press(key) : p.click(id))
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const shot = async (name) => {
    if (!shots) return
    console.log(name, await p.evaluate(() => journey.render()))
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const wallet = () => p.evaluate(() => journey.trips.account.data)
  const session = await p.context().newCDPSession(p)
  const move = async (key, t) => {
    if (touch) {
      const { x, y, width, height } = await p.locator('#touch [data-key=' + key + ']').boundingBox()
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
      })
    } else await p.keyboard.down(key)
    const state = await step(t)
    if (touch) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    else await p.keyboard.up(key)
    return state
  }
  const menu = () => click('#fuel', '7')
  const gauge = () => p.textContent('#fuel b')
  assert.equal(await gauge(), '60%')
  const seat = () => p.evaluate(() => journey.seat())
  await p.evaluate(
    (pay) => {
      const a = journey.trips.account
      for (let i = 0; i < 7; i++) a.credit(pay)
      a.purchase(12)
      a.consumeFuel(12, 300)
    },
    freightPay(hauls[0], 100, 0),
  )
  const before = await wallet()
  await click('#garage', 'g')
  await click('[data-lot=dealer]')
  await click('[data-car="13"]')
  await step(0.1)
  assert.match(await p.innerText('#lotSpecs'), /325\.000/)
  await shot('dealer')
  await click('#choose')
  await click('#cancelSale')
  assert.deepEqual(await wallet(), before)
  await click('#choose')
  await click('#buy')
  await click('#choose')
  await step(0.14)
  const bought = await wallet()
  assert.equal(bought.balance, 70000)
  assert.equal(bought.garage.active, 13)
  assert.deepEqual(bought.garage.bought, [12, 13])
  await p.evaluate(() => journey.orbit(1.24, 0.1, 0.76))
  await shot('pengendara')
  const state = await move('w', 1.32)
  assert.equal(await p.innerText('#gear'), trailIndicator(state.velocity))
  assert(state.velocity > 7 && (await seat()).dive < -0.02)
  await p.evaluate(() => journey.orbit(-1.42, 0.08, 0.78))
  await shot('tarikan')
  await move(touch ? 's' : 'Space', 0.23)
  assert((await seat()).dive > 0.04)
  await p.evaluate(() => journey.orbit(-1.42, 0.08, 0.78))
  await shot('rem')
  await step(0.68)
  assert(Math.abs((await seat()).dive) < 0.01)
  await click('#map', 'm')
  await click('#goSpbu')
  await step(0.16)
  await move('w', touch ? 1.4 : 1.49)
  await move(touch ? 's' : 'Space', touch ? 0.78 : 0.81)
  await step(0.45)
  console.log('Jalur 01', await gauge())
  assert.equal(await gauge(), 'Isi BBM')
  await menu()
  assert.deepEqual(
    await p.locator('[data-grade]').evaluateAll((nodes) => nodes.map((o) => o.dataset.grade)),
    ['ron92', 'ron98'],
  )
  const parked = await wallet()
  assert(parked.fuel.tanks[13] < 4800)
  await click('[data-ml="1000"]')
  await click('#fillFuel')
  await step(0.85)
  assert((await seat()).open && !(await seat()).riderVisible)
  await shot('spbu')
  await click('#fuelProgress button', '7')
  await step(0.1)
  assert(!(await seat()).open && (await seat()).riderVisible)
  assert.deepEqual(await wallet(), parked)
  await menu()
  await click('[data-ml="1000"]')
  await click('#fillFuel')
  await step(3.5)
  assert.match(await p.innerText('#fuelDone'), /Lunas/)
  const saved = await wallet()
  assert.equal(saved.balance, 57000)
  assert.equal(saved.fuel.tanks[13], parked.fuel.tanks[13] + 1000)
  assert.equal(saved.fuel.tanks[12], before.fuel.tanks[12])
  await click('#fuelLeave')
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, null, { polling: 200 })
  assert.deepEqual(await wallet(), saved)
  assert.equal((await seat()).bike, 13)
  console.log(
    'Merapi 125 • dealer, rem, gas, RON 92, BBM Laras 110 dan simpanan OK',
    saved.balance,
    saved.fuel.tanks,
  )
}
