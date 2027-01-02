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
