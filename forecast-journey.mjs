import assert from 'node:assert/strict'

// Fixed camera and traffic for direct comparisons. Advance the actual weather
// model and update light batches at that camera without changing the trip.
export async function forecastJourney(p, shots) {
  await p.addStyleTag({ content: 'body > :not(#game){visibility:hidden!important}' })
  const saved = await p.evaluate(() => {
    journey.climate.daylight.set(920, 0)
    journey.step()
    return [journey.state, journey.trips.account.data]
  })
  const capture = async (name, seconds, target, hour, angle = 0) => {
    const v = await p.evaluate(
      ([seconds, target, hour, angle]) => {
        const { cam, scene, sun, world, climate } = journey
        if (target !== null) climate.transition(target)
        if (hour) climate.daylight.set(hour * 60, 0)
        const [x, z] = world.mainAt(113, -3.8)
        const [u, v] = world.mainAt(163, 3)
        cam.position.set(x, angle === 2 ? 0.57 : 1.55, z)
        cam.lookAt(u, angle === 1 ? 19 : angle === 2 ? 2.3 : 4.8, v)
        climate.update(journey.state.clock + seconds, false)
        world.show(x, z)
        const drops = scene.children.find((c) => c.isLineSegments && c.material.uniforms?.cabins)
        const { calls, triangles } = journey.render()
        return {
          level: climate.front.level,
          water: climate.moisture,
          rain: climate.front.rain,
          drops: drops.visible ? drops.geometry.drawRange.count / 2 : 0,
          fog: scene.fog.density,
          light: sun.intensity,
          lamps: climate.lampDemand,
          calls,
          triangles,
        }
      },
      [seconds, target, hour, angle],
    )
    console.log(name, JSON.stringify(v))
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
    return v
  }
  const dry = await capture('cerah', 0, 0)
  const cloud = await capture('berawan', 3, 1)
  const grey = await capture('mendung', 6, 2)
  await capture('awan-rendah', 6, null, null, 1)
  const light = await capture('gerimis', 13, 3)
  const storm = await capture('deras', 23, 4)
  assert(
    dry.light > cloud.light &&
      cloud.light > grey.light &&
      grey.light > light.light &&
      light.light > storm.light,
  )
  assert(dry.fog < grey.fog && grey.fog < light.fog && light.fog < storm.fog)
  assert(!grey.drops && light.drops > 0 && light.drops < storm.drops)
  assert(!grey.water && light.water > 0 && light.water < storm.water && storm.water === 1)
  assert(!dry.lamps && grey.lamps > 0 && grey.lamps < storm.lamps)
  const night = await capture('malam', 24, null, 20)
  await capture('aspal', 24, null, null, 2)
  const after = await capture('reda', 36, 0)
  const half = await capture('surut', 47, null)
  const end = await capture('kering', 70, null)
  assert(!night.light && !after.rain && after.water > half.water && half.water > 0 && !end.water)
  assert.deepEqual(await p.evaluate(() => [journey.state, journey.trips.account.data]), saved)
}

// Play through the actual controls and game clock, including a full shower.
export async function forecastDrive(p, shots) {
  const click = (selector) => p.locator(selector).click({ timeout: 15000 })
  const shot = async (name) => {
    await p.evaluate(() => journey.render())
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const step = (seconds) =>
    p.evaluate((seconds) => {
      const { climate, trips } = journey
      const state = journey.step(seconds)
      return {
        level: climate.front.level,
        auto: climate.front.automatic,
        water: climate.moisture,
        minute: climate.daylight.minute,
        account: trips.account.data,
        x: state.x,
        z: state.z,
      }
    }, seconds)
  await p.evaluate(() => journey.climate.daylight.set(1020, 0))
  const initial = await step(0)
  await p.keyboard.press('6')
  await click('[data-sky="5"]')
  await shot('panel-pc')
  await click('#applyWeather')
  await p.keyboard.down('w')
  const moving = await step(1.2)
  await p.keyboard.up('w')
  assert(moving.auto && moving.x !== initial.x && moving.level > 0 && moving.level < 1)
  await step(11)
  await shot('otomatis')
  await p.keyboard.press('6')
  await click('[data-sky="4"]')
  await click('#applyWeather')
  const during = await step(8)
  assert(!during.auto && during.level > 3 && during.level < 4)
  const wet = await step(8)
  assert.equal(wet.water, 1)
  assert.equal(wet.minute, initial.minute)
  assert.deepEqual(wet.account, initial.account)
  await shot('berkendara')
  await p.keyboard.press('6')
  await shot('panel-hujan')
  await click('[data-sky="5"]')
  await click('#applyWeather')
  assert((await step(3)).auto)
  await p.keyboard.press('1')
  const clear = await step(1)
  assert(!clear.auto && clear.level === 0 && clear.water > 0.9)
  console.log('Kontrol PC, kemudi, jam beku, otomatis dan dompet lulus')
}

export async function forecastTouch(p, resize, step, tap, shot) {
  await p.addStyleTag({ content: '*{transition:none!important}' })
  await p.keyboard.press('6')
  await tap('[data-sky="5"]')
  await tap('#close')
  assert(!(await p.locator('#weather.automatic').count()))
  const cdp = await p.context().newCDPSession(p)
  for (const [width, height] of [
    [393, 793],
    [793, 393],
    [320, 568],
    [568, 320],
  ]) {
    await resize(width, height)
    await step()
    if (width === 393) {
      await tap('#pause')
      await tap('#openWeather')
    } else {
      const { x, y, width: w, height: h } = await p.locator('#weather').boundingBox()
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: x + w / 2, y: y + h / 2 }],
      })
      await p.locator('.forecast').waitFor({ state: 'visible', timeout: 5000 })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    assert(
      await p
        .locator('dialog')
        .evaluate((el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth),
    )
    for (let i = 0; i <= 5; i++) {
      const sel = '[data-sky="' + i + '"]'
      await tap(sel)
      assert.equal(await p.getAttribute(sel, 'aria-pressed'), 'true')
    }
    await shot('panel-' + width)
    await tap('#applyWeather')
    await step()
    assert.equal(await p.locator('#weather.automatic').count(), 1)
    if (width === 393) await shot('otomatis-sentuh')
  }
  await tap('#weather')
  assert.match(await p.getAttribute('#weather', 'aria-label'), /Cerah/)
  assert.equal(await p.locator('#weather.automatic').count(), 0)
  console.log('Cuaca sentuh, tahan, batal, rotasi dan pintasan lulus')
}
