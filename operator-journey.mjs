import assert from 'node:assert/strict'
import { contracts, guidance, validOperatorReceipt } from './src/operator.mjs'

export async function operatorJourney(p, shots, touch) {
  const click = (s) => (touch ? p.locator(s).tap({ timeout: 15000 }) : p.locator(s).click({ timeout: 15000 }))
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const state = () => p.evaluate(() => journey.operator.current)
  const account = () => p.evaluate(() => journey.trips.account.data)
  const action = () => (touch ? click('#opAction') : p.keyboard.press('b'))
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const session = touch ? await p.context().newCDPSession(p) : null
  async function hold(key, dt) {
    assert.equal(guidance(await state()).key, key)
    if (touch) {
      const b = await p.locator('#extra [data-key=' + key + ']').boundingBox()
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
      })
    } else await p.keyboard.down(key)
    await step(dt)
    if (touch) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    else await p.keyboard.up(key)
  }
  async function choose(id) {
    await click('[data-contract="' + id + '"]')
    if (id === 0) await shot('panduan')
    await click('#operatorGo')
    const { x, z } = await step(0.1)
    assert.equal((await state()).job.id, id)
    assert.deepEqual([x, z], [contracts[id].x, contracts[id].z])
    const clear = await p.evaluate(
      ([x, z]) => [
        journey.inCity(x, z, 10),
        !journey.world.blocked(x, z, 2),
        !journey.clipsShelter(x, z, 0, 5),
      ],
      [x, z],
    )
    assert.deepEqual(clear, [true, true, true], contracts[id].site + ': ' + clear)
  }
  await p.addStyleTag({ content: '* {transition:none !important}' })
  const initial = await account()
  await click('#work')
  await shot('pekerjaan')
  await click('[data-job="0"]')
  await click('#work')
  assert(await p.locator('#jobOperator').isDisabled())
  await click('#endRide')
  await click('#jobOperator')
  await shot('kontrak')
  await choose(1)
  if (!touch) {
    for (const key of ['x', 'g', 'y', 'n', 'r', 't', 'm', '4']) {
      await p.keyboard.press(key)
      await click('#operatorGo')
    }
    await p.keyboard.press('p')
    await click('#reset')
    await click('#operatorGo')
    await p.keyboard.down('w')
    assert.equal((await step(1)).velocity, 0)
    await p.keyboard.up('w')
  }
  await action()
  assert.equal((await state()).misses, 1)
  await hold('e', 1.5)
  await hold('k', 1.4)
  await action()
  await step(1)
  assert((await state()).full)
  await click('#operatorHud')
  await click('#operatorBack')
  await click('#operatorKeep')
  await click('#operatorBack')
  await click('#operatorCancel')
  await step(0.2)
  assert.equal(await state(), null)
  assert.deepEqual(await account(), initial)
  await click('#work')
  await click('#jobOperator')
  const ids = touch ? [0] : [0, 1, 2]
  for (const id of ids) {
    const before = await account()
    const job = contracts[id]
    await choose(id)
    const left = job.source > 0
    await shot('lokasi-' + id)
    for (let i = 0; i < job.loads; i++) {
      await hold(left ? 'q' : 'e', 2.45)
      await hold('k', 1.3)
      assert.equal(guidance(await state()).key, 'b')
      if (!i && id === 0) await shot('gali')
      await action()
      await step(1)
      assert((await state()).full)
      await hold('j', 1.3)
      if (!i) await shot('angkat-' + id)
      await hold(left ? 'e' : 'q', 2.45)
      await action()
      await step(0.44)
      assert.deepEqual(await account(), before)
      if (!i) await shot('tuang-' + id)
      await step(0.56)
      if (i + 1 < job.loads) {
        assert.equal((await state()).loads, i + 1)
        if (i === 0) {
          await click('#cam')
          await step(0.2)
          await shot('atas-' + id)
          await click('#cam')
        }
      }
    }
    assert.equal(await state(), null)
    const data = await account(),
      receipt = data.history[0]
    assert(validOperatorReceipt(receipt))
    assert.equal(receipt.stars, 5)
    assert.equal(data.balance, before.balance + [70000, 90000, 110000][id])
    console.log(job.site, receipt.total, data.balance)
    await shot('upah-' + id)
    await click('#operatorHistory')
    assert((await p.innerText('.offers')).includes('Operator · ' + job.site))
    if (id === ids.at(-1)) await shot('riwayat')
    await click('#reportBack')
    if (id !== ids.at(-1)) await click('#operatorMore')
    else {
      await click('#operatorFree')
      await step(0.2)
      assert(await p.locator('#operatorHud').isHidden())
      assert.equal(await p.locator('#extra button').count(), 4)
      if (!touch) {
        await p.keyboard.down('w')
        assert((await step(1)).velocity > 0)
        await p.keyboard.up('w')
      }
    }
  }
  const saved = await account()
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), saved)
  console.log('Dompet pulih', saved.balance)
}
