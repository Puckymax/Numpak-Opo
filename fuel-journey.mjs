import assert from 'node:assert/strict'
import { freightPay, hauls } from './src/freight.mjs'
import { specs } from './src/fuel.mjs'

export async function fuelJourney(p, shots, touch) {
  p.setDefaultTimeout(45000)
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
  const blocked = await p.evaluate(() => {
    const j = journey,
      s = j.world.spbu,
      errors = []
    for (const i of [0, 1, 2, 5, 6, 7, 8, 10, 11, 12, 13])
      for (let d = 11.4; d > -12; d -= 0.25) {
        const a = s.at(-1.55, d)
        if (j.clipsShelter(...a, s.yaw, i) || j.world.blocked(...a, j.fleet[i][4])) {
          errors.push([i, d])
          break
        }
      }
    return errors
  })
  assert.deepEqual(blocked, [])
  await click('#map', 'm')
  await click('#goSpbu')
  await step(0.12)
  assert.match(await gauge(), /Maju/)
  if (shots)
    await p.waitForFunction(() => getComputedStyle(document.querySelector('#notice')).opacity === '0', null, {
      polling: 100,
    })
  await shot('depan')
  await move('w', touch ? 1.24 : 1.32)
  if (touch) await move('s', 0.8)
  else await move('Space', 0.86)
  const state = await step(0.35)
  console.log('Jalur 01', state, await gauge())
  assert.equal(await gauge(), 'Isi BBM')
  await menu()
  assert(await p.isDisabled('#fillFuel'))
  await click('#close')
  await p.evaluate((pay) => journey.trips.account.credit(pay), freightPay(hauls[0], 100, 0))
  const before = await wallet()
  assert(before.fuel.tanks[0] < 39000)
  await menu()
  await click('[data-ml="full"]')
  assert(await p.isDisabled('#fillFuel'))
  await click('[data-grade="ron98"]')
  await click('[data-ml="saldo"]')
  assert.equal(await p.textContent('#volume'), '4,375 L')
  await click('[data-ml="1000"]')
  await shot('pilihan')
  if (touch) {
    await p.setViewportSize({ width: 793, height: 393 })
    await shot('lanskap')
  }
  await click('#fillFuel')
  assert.equal((touch ? await step(0.65) : await move('w', 0.65)).velocity, 0)
  await click('#fuelProgress button', '7')
  assert.deepEqual(await wallet(), before)
  await p.evaluate(() => journey.climate.daylight.set(1170, 0))
  await step(0.4)
  await menu()
  await click('[data-ml="5000"]')
  await click('#fillFuel')
  await step(2.4)
  assert(
    await p.evaluate(() => {
      const panel = document.querySelector('#fuelProgress').getBoundingClientRect()
      return panel.top >= innerHeight * 0.7 && panel.bottom <= innerHeight && panel.left > 0
    }),
  )
  await shot('pengisian')
  await step(2)
  assert.match(await p.textContent('#fuelDone'), /Lunas/)
  assert.equal((await wallet()).balance, 5000)
  assert.equal((await wallet()).fuel.tanks[0], before.fuel.tanks[0] + 5000)
  await shot('struk')
  await click('#fuelLeave')
  for (let i = 0; i < specs.length; i++) {
    await p.evaluate((i) => {
      const j = journey,
        s = j.world.spbu
      j.select(i)
      j.spawn(...s.at(-1.55, 0), s.b, -s.a)
      j.step(0.04)
    }, i)
    assert.equal(await p.isVisible('#fuel'), !!specs[i])
    if (!specs[i]) continue
    await menu()
    assert.deepEqual(
      await p.locator('[data-grade]').evaluateAll((nodes) => nodes.map((n) => n.dataset.grade)),
      specs[i].options,
    )
    await click('#close')
  }
  await p.evaluate(() => {
    const j = journey,
      s = j.world.spbu
    j.select(1)
    j.climate.daylight.set(950, 0)
    j.spawn(...s.at(-1.55, 2), s.b, -s.a)
    j.step(0.4)
  })
  await shot('motor')
  if (!touch) {
    await p.evaluate(() => {
      const j = journey,
        s = j.world.spbu
      j.spawn(...s.at(11.2, 11.4), s.b, -s.a)
      j.step(0.4)
      j.orbit(0.74, 0.17, 1.28)
    })
    await shot('harga')
  }
  await p.evaluate(() => {
    const j = journey,
      s = j.world.spbu
    j.select(7)
    j.spawn(...s.at(-1.55, 0), s.b, -s.a)
    j.climate.choose(2)
    j.step(0.4)
  })
  await menu()
  await click('[data-ml="saldo"]')
  await click('#fillFuel')
  await step(1.4)
  await shot('solar')
  await step(2)
  assert.equal((await wallet()).balance, 2)
  assert.equal((await wallet()).fuel.sold.solar, 714)
  await click('#fuelLeave')
  await p.evaluate(() => journey.climate.choose(0))
  await p.evaluate(() => {
    journey.select(0)
    journey.resetAt()
    journey.trips.account.consumeFuel(0, 65000)
    journey.step(0.1)
  })
  assert.equal((await move('w', 1)).velocity, 0)
  assert.equal(await gauge(), 'Habis')
  if (touch) await p.setViewportSize({ width: 320, height: 568 })
  await menu()
  await click('#fuelAid')
  assert.equal((await wallet()).fuel.tanks[0], 500)
  assert.equal((await wallet()).balance, 2)
  await menu()
  await click('#findFuel')
  assert((await move('w', 0.8)).velocity > 0)
  await p.evaluate(() => journey.select(3))
  // A returning driver must not be charged for the company scooter.
  await p.evaluate(() => {
    journey.select(1)
    journey.trips.account.consumeFuel(1, 5000)
    journey.ojek.start(journey.ojek.jobs[0])
    journey.step(0.016)
  })
  assert.match(await gauge(), /Dinas/)
  assert((await move('w', 0.5)).velocity > 0)
  await p.evaluate(() => {
    journey.ojek.cancel()
    journey.select(1)
    journey.step(0.016)
  })
  assert.equal(await gauge(), 'Habis')
  const saved = await wallet()
  assert.equal(saved.fuel.tanks[1], 0)
  assert(saved.fuel.tanks[0] < 500)
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, null, { polling: 200, timeout: 240000 })
  assert.deepEqual(await wallet(), saved)
  console.log('SPBU,', specs.filter(Boolean).length, 'kendaraan, pembatalan, bayar, mogok, bantuan, muat ulang lulus')
}
