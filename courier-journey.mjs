import assert from 'node:assert/strict'
import { routes, validCourierReceipt } from './src/courier.mjs'
import { quote } from './src/economy.mjs'

export async function courierJourney(p, shots, touch) {
  const click = (s) => (touch ? p.locator(s).tap({ timeout: 12000 }) : p.locator(s).click({ timeout: 12000 }))
  const work = () => (touch ? click('#work') : p.keyboard.press('4'))
  const serve = () => (touch ? click('#fare') : p.keyboard.press('b'))
  const account = () => p.evaluate(() => journey.trips.account.data)
  const step = () => p.evaluate(() => journey.step(0.1))
  const drive = () => p.evaluate(() => journey.cycleJob())
  const shot = async (name) => {
    if (!shots) return
    if (name === 'tiba' || name === 'ambil') {
      await p.waitForFunction(() => document.querySelector('#notice').style.opacity === '0', undefined, {
        polling: 100,
      })
    }
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const choose = async (id) => {
    await click('[data-route-id="' + id + '"]')
    assert.equal(await p.locator('.manifest li').count(), routes[id].drops.length + 1)
    if (id === 3) await shot('detail')
    await click('#routeGo')
    await step()
    assert.equal(await p.evaluate(() => journey.courier.current?.id), id, await p.innerText('#notice'))
    assert.match(await p.innerText('#fare'), /Ambil/)
  }

  await p.addStyleTag({ content: '* { transition:none !important }' })
  // Check the frozen prices against each leg of the actual in-game lane.
  const points = await p.evaluate(() =>
    journey.courier.jobs.map((job) =>
      job.stops.map(({ X }, i, stops) => {
        const samples = []
        if (i) for (let x = stops[i - 1].X; x < X; x += 5) samples.push([x, journey.world.mainAt(x, -2.05)])
        samples.push([X, journey.world.mainAt(X, -2.05)])
        return samples
      }),
    ),
  )
  routes.forEach((job, i) =>
    job.drops.forEach((stop, n) => {
      const lane = new Map(points[i][n + 1])
      assert.equal(quote((x) => lane.get(x), n ? job.drops[n - 1].X : job.X, stop.X).meters, stop.meters)
    }),
  )
  const initial = await account()
  await work()
  await shot('pekerjaan')
  await click('[data-job="0"]')
  await work()
  assert(await p.locator('#jobCourier').isDisabled())
  await click('#endRide')
  await click('#jobCourier')
  await shot('rute')
  await choose(1)
  await serve()
  assert.equal(await p.evaluate(() => journey.courier.index), 0)
  await drive()
  await serve()
  await step()
  await drive()
  await serve()
  await step()
  assert.equal(await p.evaluate(() => journey.courier.index), 2)
  if (!touch) {
    for (const key of ['g', 'n', 'y', 'x', 't', 'r']) {
      await p.keyboard.press(key)
      await click('#routeGo')
    }
    await p.keyboard.press('m')
    await click('#orderInfo')
    await click('#routeGo')
    await p.keyboard.press('p')
    await click('#reset')
    await click('#routeGo')
  }
  await work()
  await click('#routeBack')
  await click('#keepRoute')
  await click('#routeBack')
  await click('#abortRoute')
  await step()
  assert.deepEqual(await account(), initial)
  assert(await p.locator('#fare').isHidden())
  await work()
  await click('#jobCourier')
  const ids = touch ? [3] : [3, 0, 1, 2]
  for (const id of ids) {
    const before = await account()
    await choose(id)
    const job = routes[id]
    for (let i = 0; i <= job.drops.length; i++) {
      const end = await drive()
      assert.equal(end.velocity, 0)
      assert(await p.locator('#fare.ready').count())
      assert.deepEqual(await account(), before)
      if (id === 3 && i === 0) await shot('ambil')
      if (id === 3 && i === 3) await shot('tiba')
      await serve()
      if (i === job.drops.length) break
      await step()
      assert.equal(await p.evaluate(() => journey.courier.index), i + 1)
      await serve()
      assert.equal(await p.evaluate(() => journey.courier.index), i + 1)
      if (id === 3 && i === 0) {
        if (touch) {
          const session = await p.context().newCDPSession(p)
          const b = await p.locator('#touch [data-key=w]').boundingBox()
          await session.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
          })
          const moving = await p.evaluate(() => journey.step(0.85))
          await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
          assert(moving.velocity > 1)
        } else {
          await p.keyboard.down('w')
          await p.evaluate(() => journey.step(0.85))
          await p.keyboard.up('w')
        }
        if (shots)
          await p.waitForFunction(() => document.querySelector('#notice').style.opacity === '0', undefined, {
            polling: 120,
          })
        await p.evaluate(() => journey.orbit(-1.02, 0.16, 0.77))
        await shot('muatan')
        await p.evaluate(() => journey.orbit(0, 0.24, 1))
      }
      if (id === 3 && i === 1) {
        await work()
        await shot('aktif')
        await click('#routeGo')
      }
    }
    const saved = await account()
    const slip = saved.history[0]
    assert(validCourierReceipt(slip))
    assert.equal(slip.job, id)
    assert.equal(saved.count, before.count + 1)
    assert.equal(saved.balance, before.balance + slip.total)
    console.log(job.from, slip.conditions, slip.total, saved.balance)
    if (id === 3) {
      await shot('struk')
      await click('#routeHistory')
      assert.match(await p.innerText('.offers'), /Kurir/)
      await shot('riwayat')
      await click('#reportBack')
    }
    if (id === ids.at(-1)) {
      await click('#freeRide')
      await step()
      assert(await p.locator('#fare').isHidden())
      if (!touch) await serve()
      assert.deepEqual(await account(), saved)
    } else await click('#nextRoute')
  }
  const saved = await account()
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), saved)
  console.log('Saldo pulih', saved.balance)
  if (!touch) {
    // Stop one traffic car in our lane after the first successful hand-off.
    await work()
    await click('#jobCourier')
    await choose(1)
    for (let i = 0; i < 2; i++) {
      await drive()
      await serve()
      await step()
    }
    const first = await p.evaluate(() => journey.courier.delivered)
    await p.evaluate(() => {
      Object.assign(journey.traffic[0], { X: journey.state.x + 6, offset: -2.05, spd: 0 })
      journey.step(0.1)
    })
    await p.keyboard.down('w')
    await p.evaluate(() => journey.step(1.35))
    await p.keyboard.up('w')
    await p.keyboard.down('Space')
    await p.evaluate(() => journey.step(0.4))
    await p.keyboard.up('Space')
    assert.deepEqual(await p.evaluate(() => journey.courier.delivered), first)
    assert.equal(await p.evaluate(() => journey.courier.condition), first[0] - 20)
    await shot('benturan')
    await work()
    await shot('kondisi')
    await click('#routeBack')
    await click('#abortRoute')
    assert.deepEqual(await account(), saved)
    console.log('Kondisi sesudah benturan dan pembatalan OK')
  }
}
