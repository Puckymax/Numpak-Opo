import assert from 'node:assert/strict'
import { solarDate, soloTime, sunAt } from './src/solar.mjs'

// Reproduce one equinox regardless of the machine's date or time zone.
export async function solarJourney(p, shots, quick) {
  const date = solarDate(soloTime(Date.parse('2027-03-21T12:00:00+07:00')).day)
  const set = async (minute, rate = 0) =>
    p.evaluate(
      ([m, r, d]) => {
        const { climate, sun, step } = journey
        climate.daylight.set(m, r, d)
        journey.step(0)
        return {
          y: climate.direction.y / 96,
          light: sun.intensity,
          ambient: journey.scene.environmentIntensity,
        }
      },
      [minute, rate, date.day],
    )
  const before = await p.evaluate(() => journey.state)
  const cases = quick
    ? [
        ['siang', 720],
        ['malam', 1260],
      ]
    : [
        ['fajar', date.dawn - 12],
        ['terbit', date.dawn + 13],
        ['pagi', date.dawn + 48],
        ['siang', 720],
        ['sore', date.dusk - 48],
        ['terbenam', date.dusk - 13],
        ['senja', date.dusk + 12],
        ['malam', 1260],
      ]
  const shot = async (name) => {
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94 })
  }
  for (const [name, minute] of cases) {
    const v = await set(minute)
    assert(Math.abs(v.y - sunAt(date, minute).y) < 1e-6)
    if (name === 'malam') assert.equal(v.light, 0)
    if (name === 'siang') assert(v.light >= 3)
    const stats = await p.evaluate(() => journey.render())
    console.log(name, v, stats)
    await shot(name)
    if (name === 'terbenam' || name === 'terbit') {
      await p.evaluate(() => {
        const { cam, world, climate } = journey
        const [x, z] = world.mainAt(148, -2.05)
        cam.position.set(x, 15, z)
        cam.lookAt(cam.position.clone().add(climate.direction))
        journey.render()
      })
      await shot(name + '-langit')
    }
  }
  assert.deepEqual(await p.evaluate(() => journey.state), before)
  const accelerated = await p.evaluate(() => {
    const c = journey.climate.daylight
    c.set(1439, 120)
    const d = c.date.day,
      start = journey.state.clock
    journey.step(1)
    return [c.date.day - d, c.minute, journey.state.clock - start]
  })
  for (const v of accelerated) assert(Math.abs(v - 1) < 0.00001)
  if (!quick) {
    await p.keyboard.press('3')
    await set(1260)
    await p.evaluate(() => journey.render())
    await shot('malam-hujan')
    assert.equal(await p.evaluate(() => journey.climate.moisture), 1)
  }
}
