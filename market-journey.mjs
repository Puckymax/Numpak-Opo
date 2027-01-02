import assert from 'node:assert/strict'
import { freightPay, hauls } from './src/freight.mjs'

export async function marketJourney(p, shots, touch) {
  p.setDefaultTimeout(30000)
  const click = (id, key) => (touch ? p.tap(id) : key ? p.keyboard.press(key) : p.click(id))
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const shot = async (name) => {
    if (!shots) return
    console.log(name, await p.evaluate(() => journey.render()))
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const wallet = () => p.evaluate(() => journey.trips.account.data)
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
    const state = await step(0.08)
    const pt = await p.evaluate(() => journey.world.market.local(journey.state.x, journey.state.z))
    console.log(key, pt, state.action)
    return { ...state, pt }
  }
  await p.evaluate(() => journey.climate.daylight.set(855, 0))
  await click('#map', 'm')
  await click('#goMarket')
  assert((await step(0.5)).walking)
  await shot('depan')
  const gap = () => p.evaluate(() => journey.world.market.opening)
  assert.equal(await gap(), 0)
  await move('w', 2.1)
  assert.equal(await gap(), 1)
  await click('#cam', 'c')
  await step(0.15)
  await shot('pintu')
  await move('w', 1.23)
  await shot('lorong')
  assert.equal((await move('w', 1.85)).action, 'shelf')
  await move('a', 0.24)
  await click('#interact', 'x')
  await click('[data-more="bread"]')
  await click('[data-more="chips"]')
  await click('[data-less="chips"]')
  await click('#keepShopping')
  await move('d', 0.52)
  await click('#interact', 'x')
  await click('[data-more="coffee"]')
  await click('#keepShopping')
  assert.equal((await move('w', 2.7)).action, 'shelf')
  assert.equal(await gap(), 0)
  await click('#interact', 'x')
  await click('[data-more="tea"]')
  await click('[data-more="tea"]')
  await shot('belanja')
  await click('#keepShopping')
  await move('s', 3.05)
  assert.equal((await move('d', 0.55)).action, 'checkout')
  await click('#interact', 'x')
  assert(await p.isDisabled('#payGroceries'))
  await click('#close')
  assert.equal((await wallet()).balance, 0)
  await p.evaluate((pay) => journey.trips.account.credit(pay), freightPay(hauls[0], 100, 0))
  const before = await wallet()
  await click('#interact', 'x')
  if (touch)
    for (const [width, height] of [
      [320, 568],
      [793, 393],
      [393, 793],
    ]) {
      await p.setViewportSize({ width, height })
      assert(
        await p.evaluate(() => {
          const d = document.querySelector('dialog')
          return (
            d.scrollWidth <= d.clientWidth &&
            [...d.querySelectorAll('.martItem')].every((i) => i.scrollWidth <= i.clientWidth)
          )
        }),
      )
      await shot('keranjang-' + width)
    }
  await shot('keranjang')
  await click('#payGroceries')
  assert.match(await p.innerText('.mart'), /Lunas/)
  await shot('struk')
  await click('#martDone')
  const after = await wallet()
  assert.deepEqual(after, {
    ...before,
    groceries: { bread: 1, coffee: 1, tea: 2 },
    balance: before.balance - 22000,
  })
  await move('a', 0.83)
  assert((await move('s', 4)).pt[1] < -4)
  if (!touch) {
    const overview = await p.evaluate(() => {
      const j = journey,
        m = j.world.market,
        issues = []
      for (const [u, d] of [
        [0, 0.1],
        [0, 4],
        [1.4, 2.4],
        [-3, 5],
        [0.4, 7.74],
      ]) {
        j.toFoot(...m.at(u, d), m.yaw)
        for (const pitch of [0.03, 0.29, 1.2])
          for (let i = 0; i < 24; i++) {
            j.orbit((i * Math.PI) / 12, pitch, 1.45)
            const { x, y, z } = j.cam.position
            if (j.world.furniture.blocked(x, z, 0.08, y, 0.08)) issues.push([u, d, pitch, i])
          }
      }
      return {
        issues,
        vehicle: j.clipsShelter(...m.at(0, 0.5), m.yaw, 1),
        blocked: [
          [1.6, 5],
          [-1.6, 5],
          [0, 8.3],
          [3, 1.6],
          [-5.5, 3],
          [4, 0],
        ].every((a) => j.world.furniture.blocked(...m.at(...a), 0.22)),
      }
    })
    console.log(overview)
    assert.deepEqual(overview, { issues: [], vehicle: true, blocked: true })
    // Wait for the queue to form again on the simulation clock.
    await p.evaluate(() => {
      const j = journey,
        m = j.world.market
      j.toFoot(...m.at(0, 1), m.yaw)
      for (let k = 0; k < 330; k++) {
        const [first, second] = m.visitors
        if (first.d === 2.47 && second.d === 3.75 && !second.walk) return
        j.step(0.1)
      }
      throw Error('Antrean tidak terbentuk')
    })
    for (const [name, u, d, yaw, minute] of [
      ['antrean', 0.21, 2.21, -1.74, 820],
      ['kulkas', 0, 4.53, 0, 1230],
      ['malam', -2.2, -10, -0.17, 1200],
      ['hujan', 0.2, 1.14, 0, 1180],
    ]) {
      await p.evaluate(
        ([u, d, yaw, minute, rain]) => {
          const j = journey,
            m = j.world.market
          j.climate.daylight.set(minute, 0)
          if (rain) j.climate.choose(2)
          j.toFoot(...m.at(u, d), m.yaw + yaw)
          j.foot.first = true
          j.step(0.29)
          j.orbit(0, 0.12, 1)
        },
        [u, d, yaw, minute, name === 'hujan'],
      )
      await shot(name)
    }
  }
  await p.keyboard.press('r')
  await step(0.6)
  await click('#interact', 'x')
  assert(!(await step(1.2)).walking)
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200, timeout: 120000 })
  assert.deepEqual(await wallet(), after)
  console.log('Laras Mart lulus', after.balance)
}

// Isolate the store's geometry from city-wide renderer counters. Count
// submitted triangles before camera frustum tests at each distance.
export async function marketMetrics(p) {
  const samples = await p.evaluate(() => {
    const {
      scene,
      world: { market: m },
    } = journey
    const store = scene.getObjectByName('Laras Mart')
    const result = [5, 20, 55, 215].map((distance) => {
      m.show(...m.at(0, -distance))
      let triangles = 0,
        batches = 0,
        instances = 0
      store.traverseVisible((obj) => {
        if (!obj.isMesh) return
        const count = obj.isInstancedMesh ? obj.count : 1
        batches++
        if (obj.isInstancedMesh) instances += count
        triangles += (count * (obj.geometry.index?.count ?? obj.geometry.attributes.position.count)) / 3
      })
      return { distance, triangles, batches, instances }
    })
    m.show(journey.cam.position.x, journey.cam.position.z)
    for (let i = 0; i < 640; i++) {
      m.advance(0.05, ...m.at(0, 1))
      for (const v of m.visitors)
        if (journey.world.furniture.blocked(...m.at(v.u, v.d), 0.26)) throw Error('Jalur belanja terhalang')
    }
    return result
  })
  console.log('LOD minimarket', samples)
  const [inside, detail, far, hidden] = samples
  assert(inside.instances > 1000 && inside.batches <= 15)
  assert(inside.triangles > detail.triangles && detail.triangles > far.triangles)
  assert.equal(far.batches, 1)
  assert.equal(hidden.triangles, 0)
}
