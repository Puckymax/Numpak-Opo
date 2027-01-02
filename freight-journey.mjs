import assert from 'node:assert/strict'
import { hauls, validFreightReceipt } from './src/freight.mjs'

export async function freightJourney(p, shots, touch) {
  const click = (s) => (touch ? p.locator(s).tap({ timeout: 18000 }) : p.locator(s).click({ timeout: 18000 }))
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const state = () => p.evaluate(() => journey.freight.current)
  const account = () => p.evaluate(() => journey.trips.account.data)
  const action = () => (touch ? click('#fare') : p.keyboard.press('b'))
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const session = touch ? await p.context().newCDPSession(p) : null
  async function hold(key, on) {
    if (!touch) return on ? p.keyboard.down(key) : p.keyboard.up(key)
    const b = await p.locator('#touch [data-key=' + key + ']').boundingBox()
    await session.send('Input.dispatchTouchEvent', {
      type: on ? 'touchStart' : 'touchEnd',
      touchPoints: on ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] : [],
    })
  }
  async function choose(id) {
    await click('[data-haul="' + id + '"]')
    if (!id) await shot('panduan')
    await click('#haulGo')
    await step(0.1)
    assert.equal((await state()).job.id, id)
  }
  await p.addStyleTag({ content: '* {transition:none !important}' })
  const initial = await account()
  await click('#work')
  await shot('pekerjaan')
  await click('[data-job="0"]')
  await click('#work')
  assert(await p.locator('#jobFreight').isDisabled())
  await click('#endRide')
  await click('#jobFreight')
  await shot('rute')
  await choose(2)
  await action()
  await step(3.8)
  await shot('excavator')
  if (!touch) {
    for (const key of ['x', 'g', 'y', 'n', 'r', 't', 'm', '4']) {
      await p.keyboard.press(key)
      await click('#haulGo')
    }
    await p.keyboard.press('p')
    await click('#reset')
    await click('#haulGo')
  }
  await click('#work')
  await click('#haulReturn')
  await click('#haulKeep')
  await click('#haulReturn')
  await click('#haulCancel')
  await step(0.1)
  assert.equal(await state(), null)
  assert.deepEqual(await account(), initial)
  await click('#work')
  await click('#jobFreight')
  const ids = touch ? [0] : [0, 1, 2, 3, 4]
  for (const id of ids) {
    const before = await account(),
      j = hauls[id]
    await choose(id)
    await shot('asal-' + id)
    await action()
    await step(2.6)
    assert.equal((await state()).phase, 'loading')
    if (id === 0 || id === 2) await shot('muat-' + id)
    await step(2.5)
    assert.equal((await state()).phase, 'drive')
    if (!id) await action()
    assert.deepEqual(await account(), before)
    await hold('w', true)
    await step(3)
    assert((await state()).speed > 4)
    console.log('Berangkat', j.from)
    const drive = (m) => p.evaluate((m) => journey.haulTo(m), m)
    await drive(Math.round(j.meters / 2))
    await shot('jalan-' + id)
    await drive(45)
    await drive(12)
    await hold('w', false)
    await hold('s', true)
    await step(2.7)
    await hold('s', false)
    const c = await state()
    console.log('Tiba', j.to, j.meters - c.meters, c.damage, c.time)
    assert(c.speed === 0 && j.meters - c.meters <= 6)
    await shot('tiba-' + id)
    await action()
    await step(1.71)
    assert.equal((await state()).phase, 'unloading')
    await shot('bongkar-' + id)
    assert.deepEqual(await account(), before)
    await step(1.37)
    assert.equal(await state(), null)
    const saved = await account(),
      r = saved.history[0]
    assert(validFreightReceipt(r))
    assert.equal(r.stars, 5)
    assert.equal(saved.balance, before.balance + j.base + 35000)
    await shot('slip-' + id)
    await click('#haulHistory')
    assert((await p.innerText('.offers')).includes(j.goods))
    if (id === ids.at(-1)) await shot('riwayat')
    await click('#reportBack')
    if (id !== ids.at(-1)) await click('#haulMore')
    else {
      await click('#haulFree')
      await step(0.2)
      assert(await p.locator('#fare').isHidden())
    }
  }
  const saved = await account()
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), saved)
  console.log('Dompet pulih', saved.balance)
}
