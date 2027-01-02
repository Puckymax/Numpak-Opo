import assert from 'node:assert/strict'
import { freightPay, hauls } from './src/freight.mjs'

export async function warungJourney(p, shots, touch) {
  p.setDefaultTimeout(30000)
  const tap = (id, key) => (touch ? p.tap(id) : key ? p.keyboard.press(key) : p.click(id))
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const shot = async (name) => {
    if (!shots) return
    console.log(name, await p.evaluate(() => journey.render()))
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94 })
  }
  const pos = () =>
    p.evaluate(() => {
      const { x, z } = journey.state
      return journey.world.warung.local(x, z)
    })
  const session = await p.context().newCDPSession(p)
  async function move(key, t) {
    if (touch) {
      const { x, y, width, height } = await p.locator('#footPad [data-key=' + key + ']').boundingBox()
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
      })
    } else await p.keyboard.down(key)
    await step(t)
    if (touch) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    else await p.keyboard.up(key)
    const state = await step(0.12)
    console.log(key, await pos(), state.action)
    return state
  }
  const wallet = () => p.evaluate(() => journey.trips.account.data)
  await p.evaluate(() => journey.climate.daylight.set(900, 0))
  await tap('#map', 'm')
  await tap('#goWarung')
  assert((await step(0.55)).walking)
  await shot('depan')
  assert(
    await p.evaluate(() => {
      const { warung: w, furniture } = journey.world
      return (
        journey.clipsShelter(...w.at(0, 0.2), w.yaw, 1) &&
        [
          [3.32, 1.95],
          [0, 6.15],
          [-4.73, 4],
          [0, 8.35],
          [1.65, 0.5],
        ].every((a) => furniture.blocked(...w.at(...a), 0.22))
      )
    }),
  )
  await move('w', 2.7)
  await tap('#cam', 'c')
  await step(0.1)
  await shot('ruang')
  const state = await move('w', 3.3)
  await shot('kasir')
  assert.equal(state.action, 'meal')
  const [u, d] = await pos()
  assert(Math.abs(u) < 0.08 && d > 5.2 && d < 5.65)
  await tap('#interact', 'x')
  await tap('[data-dish="0"]')
  assert(await p.isDisabled('#payMeal'))
  await tap('#close')
  assert.equal((await wallet()).balance, 0)
  const initial = await p.evaluate(
    (pay) => {
      journey.trips.account.credit(pay)
      return journey.trips.account.data.balance
    },
    freightPay(hauls[0], 100, 0),
  )
  await tap('#interact', 'x')
  await shot('menu')
  if (touch) {
    for (const [width, height] of [
      [320, 568],
      [793, 393],
      [393, 793],
    ]) {
      await p.setViewportSize({ width, height })
      assert(
        await p.evaluate(() => {
          const panel = document.querySelector('dialog')
          return (
            panel.scrollWidth <= panel.clientWidth &&
            [...panel.querySelectorAll('[data-dish]')].every((item) => item.scrollWidth <= item.clientWidth)
          )
        }),
        'Menu overflow at ' + width,
      )
    }
  }
  await tap('[data-dish="1"]')
  await tap('#dishBack')
  assert.equal((await wallet()).balance, initial)
  await tap('[data-dish="0"]')
  await tap('#payMeal')
  await shot('struk')
  await tap('#mealDone')
  const after = await wallet()
  assert.equal(after.balance, initial - 12000)
  assert.deepEqual(after.meals, [1, 0, 0, 0])
  await p.evaluate(() => {
    journey.climate.daylight.set(1170, 0)
    journey.climate.choose(2)
  })
  await move('s', 2)
  await shot('malam')
  await tap('#cam', 'c')
  await move('s', 3.35)
  assert((await pos())[1] < -3)
  await shot('hujan')
  if (!touch) {
    await p.evaluate(() => {
      const w = journey.world.warung
      journey.toFoot(...w.at(0.93, 0.36), w.yaw + 0.82)
      journey.foot.first = true
      journey.step(0.18)
    })
    await shot('meja')
  }
  const collisions = await p.evaluate(() => {
    const { world, cam } = journey
    const w = world.warung,
      hits = []
    for (const d of [-1.8, 0.1, 2.8, 5.3]) {
      journey.toFoot(...w.at(0, d), w.yaw)
      for (const pitch of [0.04, 0.3, 1.2])
        for (let i = 0; i < 24; i++) {
          journey.orbit((i * Math.PI) / 12, pitch, 1.45)
          const { x, y, z } = cam.position
          if (world.furniture.blocked(x, z, 0.12, y, 0.12)) hits.push([d, pitch, i])
        }
    }
    return hits
  })
  assert.deepEqual(collisions, [])
  console.log('288 camera angles clear')
  if (touch) {
    await tap('#map')
    await tap('#returnCar')
  } else await p.keyboard.press('r')
  assert.equal((await step(0.5)).action, 'enter')
  await tap('#interact', 'x')
  assert(!(await step(0.7)).walking)
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { timeout: 180000 })
  assert.deepEqual(await wallet(), after)
  console.log('Warung access, collision, cancellation, payment, exit and reload OK')
}
