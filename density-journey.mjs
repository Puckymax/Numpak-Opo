import assert from 'node:assert/strict'
import { demandAt, flowLabel } from './src/density.mjs'

// A continuous trip. Only the visual clock, camera and player position are
// controlled here. Traffic is never staged or reset between observations.
export async function densityJourney(page, shots) {
  await page.evaluate(() => {
    const { world, spawn, climate } = journey
    spawn(...world.mainAt(246, -16))
    climate.choose(0)
    journey.step(0.02)
  })
  const hud = await page.addStyleTag({ content: 'body > :not(#game,dialog) {visibility:hidden!important}' })
  const photo = async (name, side = false) => {
    if (!shots) return
    await page.evaluate((side) => {
      const { cam, world, activity } = journey
      journey.step()
      const at = (d, s, y) => {
        const [x, z] = world.mainAt(d, s)
        return [x, y, z]
      }
      cam.position.set(...(side ? at(230, 17, 15) : at(227, -0.5, 6.7)))
      cam.lookAt(...(side ? at(211, 1, 0) : at(192, -2, 1)))
      world.show(cam.position.x, cam.position.z, journey.state.clock)
      activity(journey.state.clock, cam.position.x, cam.position.z, cam)
      journey.render()
    }, side)
    await page.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const set = async (m) => {
    await page.keyboard.press('5')
    await page.locator('#solarRange').fill(String(m))
    await page.click('[data-rate="0"]')
    assert.equal(await page.innerText('#flowLabel'), flowLabel(demandAt(m)))
    await page.click('#solarApply')
  }
  const results = []
  for (const [name, m] of [
    ['pagi', 480],
    ['siang', 720],
    ['sepi', 120],
    ['sore', 1020],
  ]) {
    await set(m)
    const sample = async (steps) =>
      page.evaluate((steps) => {
        const { traffic, tick, world, climate, line } = journey
        const pool = traffic.filter((c) => c.demand !== undefined)
        if (pool.length !== 42) throw Error('pool ' + pool.length)
        const west = world.lights.crossings.find((c) => c.branch)
        const east = world.lights.crossings.find((c) => c.inbound)
        let subtotal = 0,
          crossed = 0,
          gap = Infinity,
          queue = 0,
          active = 0,
          frames = 0
        const visible = [],
          previous = []
        for (let k = 0; k < steps; k++) {
          for (let i = 0; i < pool.length; i++) {
            const c = pool[i]
            visible[i] = c.g.visible
            previous[i] = c.returnIn || c.branch || c.depart ? null : c.X
          }
          tick(0.016)
          let waiting = 0
          for (let i = 0; i < pool.length; i++) {
            const c = pool[i]
            if (visible[i] && c.returnIn === Infinity) throw Error('Retired visible vehicle')
            if (c.returnIn) continue
            if (c.right && c.branch?.entered) {
              const point = world.lights.branch.right.path.at(c.branch.d)
              if (line.blocks(point[0], point[1], c.half) || west.light !== 2 || west.inProgress)
                throw Error('Rail conflict')
            }
            if (c.depart?.d < 6 && east.inProgress) throw Error('Crosswalk conflict')
            if (c.branch || c.depart || c.X < 120 || c.X > 390) continue
            if (previous[i] !== null && previous[i] <= 260 && c.X > 260) crossed++
            if (k % 25 !== 0) continue
            if (c.lamps.speed < 0.5) waiting++
            for (const other of traffic) {
              if (c === other || other.branch || other.returnIn || Math.abs(c.offset - other.offset) > 0.6)
                continue
              gap = Math.min(gap, Math.abs(c.X - other.X) - c.half - other.half)
            }
          }
          if (k % 25 === 0) {
            frames++
            const live = pool.filter((c) => !c.returnIn)
            active += live.length
            subtotal += live.filter((c) => !c.branch && !c.depart && c.X >= 120 && c.X <= 390).length
            queue = Math.max(queue, waiting)
          }
        }
        return {
          minute: climate.daylight.minute,
          mean: +(subtotal / frames).toFixed(2),
          active: +(active / frames).toFixed(2),
          crossed,
          queue,
          gap,
        }
      }, steps)
    if (name === 'pagi') {
      await sample(260)
      await photo('awal')
      await photo('atas', true)
      await sample(14740)
    } else await sample(15000)
    await photo(name)
    const result = await sample(15000)
    console.log(name, result)
    assert.equal(result.minute, m)
    assert(result.gap >= 1.099, 'Insufficient headway at ' + name)
    results.push(result)
    await photo(name + '-simpang', true)
  }
  const [am, mid, low, pm] = results
  for (const high of [am, pm]) {
    assert(high.active > mid.active && mid.active > low.active)
    assert(high.mean > low.mean && high.crossed > low.crossed)
  }
  await hud.evaluate((el) => el.remove())
  await page.reload()
  await page.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(
    await page.evaluate(() => [journey.climate.daylight.minute, journey.climate.daylight.rate]),
    [1020, 0],
  )
  console.log('Density transitions and reload OK')
}

// Verify the first frame after loading a saved night, then drive the actual
// solar clock from the quiet period through the morning peak at 120x.
export async function densityReload(page, shots) {
  const show = async (minute, name) => {
    await page.evaluate(() => journey.render())
    await page.keyboard.press('5')
    await page.locator('#solarRange').fill(String(minute))
    await page.click('[data-rate="0"]')
    assert.equal(await page.innerText('#flowLabel'), flowLabel(demandAt(minute)))
    if (shots)
      await page.screenshot({ path: shots + '/' + name + '.jpg', quality: 95, animations: 'disabled' })
  }
  await show(480, 'jam-sibuk')
  await page.click('#close')
  await show(120, 'jam-sepi')
  await page.click('#solarApply')
  await page.reload()
  await page.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  const result = await page.evaluate(() => {
    const { traffic, climate, tick, world, spawn } = journey
    const fleet = traffic.filter((c) => c.demand !== undefined)
    const count = () => fleet.filter((c) => c.returnIn !== Infinity).length
    const initial = count()
    const minute = climate.daylight.minute
    const rates = []
    spawn(...world.mainAt(246, -16))
    climate.daylight.set(239, 120)
    let previous = count()
    for (let i = 0; i < 6250; i++) {
      tick(0.016)
      const active = count()
      if (active !== previous) {
        if (active - previous !== 1) throw Error('Sudden change in fleet size')
        rates.push(i * 0.016)
        previous = active
      }
    }
    return {
      minute,
      initial,
      final: count(),
      entries: rates.length,
      minInterval: Math.min(...rates.slice(1).map((s, i) => s - rates[i])),
    }
  })
  console.log('Saved night and sunrise', result)
  assert.equal(result.minute, 120)
  assert.equal(result.initial, 11)
  assert.equal(result.final, 42)
  assert.equal(result.entries, 31)
  assert(result.minInterval >= 1.5)
}
