import assert from 'node:assert/strict'

export async function ojekJourney(p, shots, touch) {
  const click = (selector) =>
    touch ? p.locator(selector).tap({ timeout: 12000 }) : p.locator(selector).click({ timeout: 12000 })
  const work = () => (touch ? click('#work') : p.keyboard.press('4'))
  const serve = () => (touch ? click('#fare') : p.keyboard.press('b'))
  const account = () => p.evaluate(() => journey.trips.account.data)
  const step = () => p.evaluate(() => journey.step(0.1))
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const accept = async (id) => {
    await work()
    await click('#jobOjek')
    await click('[data-order="' + id + '"]')
    await step()
    assert.equal(await p.evaluate(() => journey.ojek.current?.id), id, await p.innerText('#notice'))
  }
  await p.addStyleTag({ content: '* { transition:none !important }' })
  const initial = await account()
  await work()
  await shot('pekerjaan')
  await click('[data-job="0"]')
  await work()
  assert(await p.locator('#jobOjek').isDisabled())
  await click('#endRide')
  await click('#jobOjek')
  assert.equal(await p.locator('[data-order]').count(), 5)
  await shot('order')
  await click('[data-order="0"]')
  await step()
  await serve()
  assert.equal(await p.evaluate(() => journey.ojek.onboard), false)
  if (touch) {
    const session = await p.context().newCDPSession(p)
    const b = await p.locator('#touch [data-key=w]').boundingBox()
    const before = await step()
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
    })
    const moving = await p.evaluate(() => journey.step(1))
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    assert(moving.x > before.x + 1 && moving.velocity > 1)
    assert((await step()).velocity < moving.velocity)
  } else {
    for (const key of ['n', 'y', 'g', 't', 'x', 'r']) {
      await p.keyboard.press(key)
      await click('#resumeOrder')
    }
    await p.keyboard.press('m')
    await click('#rideOn')
    await p.keyboard.press('p')
    await click('#reset')
    await click('#resumeOrder')
  }
  await work()
  await click('#cancelOrder')
  await click('#resumeOrder')
  await click('#cancelOrder')
  await click('#cancelOrder')
  assert.deepEqual(await account(), initial)
  let total = initial.balance
  for (const id of touch ? [1] : [0, 1, 2, 3, 4]) {
    await accept(id)
    assert.match(await p.innerText('#fare'), /Jemput/)
    const pickup = await p.evaluate(() => journey.cycleJob())
    assert.equal(pickup.velocity, 0)
    if (id === 1) await shot('jemput')
    await serve()
    await step()
    assert.match(await p.innerText('#fare'), /Antar/)
    assert.deepEqual((await account()).balance, total)
    if (id === 1) {
      await p.evaluate(() => journey.orbit(-1.16, 0.12, 0.74))
      await shot('boncengan')
      await p.evaluate(() => journey.orbit(0, 0.24, 1))
      await work()
      await shot('aktif')
      await click('#resumeOrder')
      if (!touch) {
        await p.keyboard.down('w')
        const moving = await p.evaluate(() => journey.step(1.1))
        await p.keyboard.up('w')
        assert(moving.velocity > 1)
        await p.evaluate(() => journey.orbit(1.96, 0.08, 0.82))
        await shot('melaju')
        await p.evaluate(() => journey.orbit(0, 0.24, 1))
      }
    }
    const arrival = await p.evaluate(() => journey.cycleJob())
    assert(arrival.x > pickup.x + 250 && arrival.velocity === 0)
    if (id === 1) await shot('tujuan')
    await serve()
    const saved = await account()
    const item = saved.history[0]
    assert.equal(item.kind, 'ojek')
    assert.equal(item.job, id)
    total += item.total
    assert.equal(saved.balance, total)
    console.log('Order', id, item, total)
    if (id === 1) await shot('struk')
    await click('#keepDriving')
    await step()
    if (!touch) await serve()
    assert.deepEqual(await account(), saved)
  }
  const saved = await account()
  await work()
  await click('[data-pane="2"]')
  assert.match(await p.innerText('.offers'), /Ojek/)
  await shot('riwayat')
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), saved)
  console.log('Dompet pulih', total)
}
