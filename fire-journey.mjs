import assert from 'node:assert/strict'
import { validFireReceipt } from './src/fire.mjs'

export async function fireJourney(p, shots, touch) {
  const click = (s) => (touch ? p.locator(s).tap({ timeout: 15000 }) : p.locator(s).click({ timeout: 15000 }))
  const action = () => (touch ? click('#interact') : p.keyboard.press('x'))
  const work = () => (touch ? click('#work') : p.keyboard.press('4'))
  const step = (t = 0.1) => p.evaluate((t) => journey.step(t), t)
  const account = () => p.evaluate(() => journey.trips.account.data)
  const state = () => p.evaluate(() => journey.fire.current)
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const session = touch ? await p.context().newCDPSession(p) : null
  async function hold(on, selector = '#hose', key = 'b') {
    if (!touch) return on ? p.keyboard.down(key) : p.keyboard.up(key)
    const b = on && (await p.locator(selector).boundingBox())
    await session.send('Input.dispatchTouchEvent', {
      type: on ? 'touchStart' : 'touchEnd',
      touchPoints: on ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] : [],
    })
  }
  async function choose(id) {
    await click('[data-call="' + id + '"]')
    if (id === 2) await shot('detail')
    await click('#fireGo')
    await step()
    assert.equal((await state())?.job.id, id, await p.innerText('#notice'))
  }
  await p.addStyleTag({ content: '* { transition:none !important }' })
  const initial = await account()
  await work()
  await shot('pekerjaan')
  await click('[data-job="0"]')
  await work()
  assert(await p.locator('#jobFire').isDisabled())
  await click('#endRide')
  await click('#jobFire')
  await shot('panggilan')
  await choose(1)
  await action()
  assert.equal((await state()).phase, 'drive')
  if (!touch) {
    for (const key of ['g', 'y', 'n', 't', 'r']) {
      await p.keyboard.press(key)
      await click('#fireGo')
    }
    await p.keyboard.press('m')
    await click('#callInfo')
    await click('#fireGo')
    await p.keyboard.press('p')
    await click('#reset')
    await click('#fireGo')
  }
  await click('#fireHud')
  await click('#fireReturn')
  await click('#fireKeep')
  await click('#fireReturn')
  await click('#fireCancel')
  assert.deepEqual(await account(), initial)
  await work()
  await click('#jobFire')
  const ids = touch ? [2] : [0, 1, 2]
  for (const id of ids) {
    const before = await account()
    await choose(id)
    if (touch) await click('#siren')
    else await p.keyboard.press('h')
    await step()
    assert.equal(await p.getAttribute('#siren', 'aria-pressed'), 'true')
    await hold(true, '#touch [data-key=w]', 'w')
    assert((await step(1.1)).velocity > 1)
    await hold(false, '#touch [data-key=w]', 'w')
    if (id === ids[0]) await shot('respons')
    const stop = await p.evaluate(() => journey.cycleJob())
    console.log('Lokasi', id, [stop.x, stop.z], stop.velocity, (await state()).time)
    assert.equal(stop.velocity, 0)
    if (id === ids[0]) await shot('parkir')
    await action()
    const player = await step(0.8)
    const c = await state()
    assert.equal(c.phase, 'fire', await p.innerText('#notice'))
    assert(player.walking)
    console.log('Turun', player.x, player.z, c.job.fire, await p.innerText('#fireHud'))
    assert(await p.isEnabled('#hose'))
    if(touch) {
      for(const [width,height] of [[320,568],[568,320],[793,393],[393,793]]){
        await p.setViewportSize({width,height})
        await step()
        for(const sel of ['#hose','#fireHud','#footPad [data-key=shift]','#footPad [data-key=w]']){
          assert(await p.locator(sel).evaluate(el=>{
            const r=el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          }),sel+' '+width)
        }
      }
    }
    await hold(true)
    await step(1.25)
    assert((await state()).spraying)
    if (id === ids[0]) await shot('selang')
    await hold(false)
    const left = (await state()).left
    await step(0.5)
    assert.equal((await state()).left, left)
    if (id === 2) {
      await p.evaluate(() => journey.orbit(-0.23, 0.10, 1.12))
      await hold(true)
      await step(1.1)
      await shot('padamkan')
      await step(9.8)
      await hold(false)
      assert((await state()).refilling)
      await shot('isi')
      await hold(true)
      await step(3.1)
      await hold(false)
      assert(!(await state()).refilling)
      assert((await state()).water > 350)
      await p.evaluate(() => journey.orbit(0, 0.24, 1))
    }
    await hold(true)
    await step(12)
    await hold(false)
    assert.equal((await state()).phase, 'rescue')
    assert.deepEqual(await account(), before)
    if (id === ids[0]) await shot('evakuasi')
    for (let n = 0; n < c.job.residents; n++) {
      const range = await p.evaluate(() => {
        const { fire, state, world } = journey
        const { at, meters } = fire.status(state.x, state.z, 0)
        if (meters > 4) journey.walk(world.mainAt(at[0], -5.55))
        return fire.status(journey.state.x, journey.state.z, 0).meters
      })
      console.log('Warga', n, range)
      assert(range <= 4)
      assert.deepEqual(await account(), before)
      if (id === 2 && n === 1) await shot('warga')
      await action()
      if (n + 1 < c.job.residents) await step()
    }
    assert.equal(await state(), null)
    const saved = await account(),
      slip = saved.history[0]
    assert(validFireReceipt(slip))
    assert.equal(slip.job, id)
    assert.equal(saved.count, before.count + 1)
    assert.equal(saved.balance, before.balance + slip.total)
    console.log(slip, saved.balance)
    if (id === 2) {
      await shot('laporan')
      await click('#fireHistory')
      assert.match(await p.innerText('.offers'), /Damkar/)
      await shot('riwayat')
      await click('#reportBack')
      await click('#fireFree')
      await step()
      assert(await p.locator('#fireHud').isHidden())
      assert.deepEqual(await account(), saved)
    } else await click('#fireMore')
  }
  const saved = await account()
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), saved)
  console.log('Dompet pulih', saved.balance)
}
