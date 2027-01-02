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

export async function shiftJourney(p, screenshots, touch) {
  const click = (selector) => {
    const button = p.locator(selector)
    return touch ? button.tap({ timeout: 15000 }) : button.click({ timeout: 15000 })
  }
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
  if (touch) await click('#work')
  else await press('4')
  await click('#jobBST')
  await shot('shift')
  assert.match(await p.innerText('.shiftHero'), /4:30/)
  await click('#shiftGo')
  await step(0.1)
  assert.match(await p.innerText('#shiftData'), /2 penumpang/, await p.innerText('#notice'))
  const input = touch && (await p.context().newCDPSession(p))
  if (touch) {
    const b = await p.locator('#railControls [data-key="w"]').boundingBox()
    await input.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
    })
  } else await p.keyboard.down('w')
  await step(16)
  await shot('kabin')
  if (!touch) {
    await press('c')
    await press('c')
    await step(4)
    await shot('jalan')
  }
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
  if (touch) await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  else await p.keyboard.up('w')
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
  if (touch) {
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [793, 393],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForFunction(() => Math.abs(journey.cam.aspect - innerWidth / innerHeight) < 0.001)
      await shot('gaji-' + width)
      assert(
        await p
          .locator('dialog')
          .evaluate((d) => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight),
        'Laporan ' + width,
      )
    }
    await click('#shiftHistory')
    await shot('riwayat-lanskap')
    await click('#reportBack')
    await p.setViewportSize({ width: 393, height: 793 })
  }
  await click('#shiftHistory')
  assert.match(await p.innerText('.offers'), /BST 01[\s\S]*Pasar Pon/)
  await shot('riwayat')
  await click('#reportBack')
  if (touch) await p.setViewportSize({ width: 568, height: 320 })
  await click('#shiftExit')
  assert((await step(1)).walking)
  assert.deepEqual(await wallet(), paid)
  assert.deepEqual(await stored(legacyKey), legacy)
  if (touch) return
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await wallet(), paid)
  // Role changes and alighting require a confirmed cancellation. No payment.
  const start = async () => {
    await press('y')
    await click('#shiftMenu')
    await click('#shiftGo')
    await step(2)
    assert.match(await p.innerText('#duty'), /SHIFT SOPIR/)
  }
  await start()
  await press('h')
  await click('#cancelShift')
  await click('#undoShift')
  await click('#shiftGo')
  await press('e')
  await click('#cancelShift')
  await click('#confirmShift')
  await step(0.1)
  assert.equal(await p.evaluate(() => journey.bus.role), 'driver')
  assert(await p.locator('#shiftData').isHidden())
  await press('h')
  assert.equal(await p.evaluate(() => journey.bus.role), 'passenger')
  await press('x')
  assert((await step(0.5)).walking)
  assert.deepEqual(await wallet(), paid)

  // Repeat with a hard brake and a confirmed skip.
  await start()
  await p.keyboard.down('w')
  await step(14)
  await p.keyboard.up('w')
  await p.keyboard.down('Space')
  await step(0.3)
  await p.keyboard.up('Space')
  await press('y')
  await click('#skipBus')
  await click('#confirmShift')
  await step(0.1)
  assert.match(await p.innerText('#shiftData'), /Tanpa bonus waktu/)
  await press('y')
  assert.equal(await p.locator('.bstLine .miss').count(), 1)
  await shot('status')
  await click('#shiftGo')
  await p.keyboard.down('w')
  const missed = await arrive()
  await p.keyboard.up('w')
  assert.deepEqual(
    missed.stops.map((s) => s.index),
    [0, 2, 3, 4],
  )
  await step(5)
  const last = await wallet()
  const penalty = last.history[0]
  assert.equal(penalty.hardBrakes, 1)
  assert.equal(penalty.impacts, 0)
  assert.equal(penalty.stars, 3)
  assert.equal(penalty.punctual, 0)
  assert.equal(penalty.deduction, 5000)
  assert.equal(penalty.total, 32500)
  assert.equal(last.balance, 97500)
  assert.equal(last.count, 3)
  await shot('potongan')
  await click('#close')
  await step(10)
  await press('h')
  await step(2)
  assert.deepEqual(await wallet(), last)
  assert.deepEqual(await stored(walletKey), last)
  assert.deepEqual(await stored(legacyKey), legacy)
  console.log('Saldo setelah pembatalan dan shift dengan potongan', last.balance)
}
