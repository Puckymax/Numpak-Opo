import assert from 'node:assert/strict'

// Stage distances only. Production simulation chooses the brake, signal,
// wetness and day/night states. No test controls ship in the offline build.
export async function npcJourney(p, shots) {
  await p.addStyleTag({ content: 'body > :not(#game) { visibility:hidden!important }' })
  const capture = async (name, from, to) => {
    const result = await p.evaluate(
      ([from, to]) => {
        const { cam, world, scene, climate } = journey
        const point = ([X, s, y]) => {
          const [x, z] = world.mainAt(X, s)
          return [x, y, z]
        }
        cam.position.set(...point(from))
        cam.lookAt(...point(to))
        world.show(cam.position.x, cam.position.z)
        const batch = scene.getObjectByName('Lampu kendaraan NPC')
        return { ...journey.render(), count: batch.geometry.instanceCount, wet: climate.moisture }
      },
      [from, to],
    )
    console.log(name, result)
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 96 })
    return result
  }
  await p.evaluate(() => {
    const { traffic, world, climate, bus, busStops } = journey
    for (const c of traffic) c.g.visible = false
    const [car, west, bike, lead] = traffic
    const busWest = traffic.find((c) => c.lampKind === 'bus')
    traffic.splice(0, traffic.length, car, west, bike, lead, bus.car, busWest)
    window.group = { car, west, bike, lead, busWest }
    journey.spawn(...world.mainAt(101, -2.05))
    car.X = 154
    bike.X = 151
    west.X = 150
    lead.X = 140
    busWest.X = 179
    bus.wait(busStops[2])
    climate.daylight.set(720, 0)
    journey.step(0.25)
  })
  const front = () => [
    [165, -0.65, 1.19],
    [149, -3.1, 1.22],
  ]
  const day = await capture('siang', ...front())
  await p.evaluate(() => {
    journey.climate.daylight.set(1200, 0)
    journey.step()
  })
  const night = await capture('sorot', ...front())
  assert(night.count > day.count && night.wet === 0)
  await p.evaluate(() => {
    journey.climate.choose(2)
    journey.step()
  })
  const wet = await capture('hujan', ...front())
  assert.equal(wet.wet, 1)
  assert.equal(wet.count, night.count)
  await p.evaluate(() => {
    journey.climate.daylight.set(720, 0)
    journey.step()
  })
  const shower = await capture('hujan-siang', ...front())
  assert.equal(shower.count, night.count)
  await p.evaluate(() => {
    journey.climate.daylight.set(1200, 0)
    journey.step()
  })
  await capture('aspal', [162, -3.7, 0.75], [145, -1.3, 1.65])
  await capture('arus', [143, -0.22, 1.33], [172, -2.15, 1.1])
  const stop = await p.evaluate(() => {
    const { car, west, bike, lead, busWest } = group
    car.X = 131
    lead.X = 136.44
    bike.X = 52
    west.X = 134
    busWest.X = 149
    journey.step(0.12)
    return [car.lamps.brake, lead.lamps.brake, journey.bus.car.lamps.brake]
  })
  assert.deepEqual(stop, [true, false, true])
  const rear = () => [
    [119, -1.78, 1.26],
    [135, -3.72, 1.23],
  ]
  await capture('rem', ...rear())
  const signal = await p.evaluate(() => {
    const { bus } = journey
    journey.step(8.12 - bus.dwell)
    return [bus.car.lamps.flash, bus.car.lamps.brake, bus.door]
  })
  assert(signal[0] === 1 && signal[1] && signal[2] < 1)
  const on = await capture('sein-bst', [118, -3.77, 1.24], [130, -4.54, 1.34])
  await p.evaluate(() => journey.step(0.35))
  const off = await capture('jeda-bst', [118, -3.77, 1.24], [130, -4.54, 1.34])
  assert.equal(await p.evaluate(() => journey.bus.car.lamps.flash), 0)
  assert(on.count > off.count)
  await p.evaluate(() => {
    const { car, west, bike, lead, busWest } = group
    journey.select(6)
    journey.spawn(...journey.world.mainAt(138, -2.05))
    car.spd = bike.spd = 8
    car.X = 158
    bike.X = 160
    lead.X = 188
    west.X = 166
    busWest.X = 185
    journey.step(0.3)
  })
  await p.keyboard.press('h')
  const signals = () => p.evaluate(() => [group.car, group.bike, group.west].map((c) => c.lamps.flash))
  await p.evaluate(() => journey.step(0.12))
  assert.deepEqual(await signals(), [-1, -1, 0])
  await capture('sein-kiri', [150, -0.72, 1.14], [169, -4.1, 1.32])
  await p.evaluate(() => journey.step(1.85))
  assert.deepEqual(await p.evaluate(() => [group.car.lamps.shift, group.bike.lamps.shift]), [0.28, 0.46])
  await p.keyboard.press('h')
  await p.evaluate(() => journey.step(1.32))
  assert.deepEqual(await signals(), [1, 1, 0])
  await p.evaluate(() => journey.step(2))
  assert.deepEqual(await p.evaluate(() => [group.car.lamps.shift, group.bike.lamps.shift]), [0, 0])
  const approach = await p.evaluate(() => {
    const { bus, busStops, stopCenter, world } = journey
    journey.spawn(...world.mainAt(230, -2.05))
    bus.car.X = stopCenter(busStops[3]) - 23
    group.busWest.X = 316
    journey.step(0.12)
    return [bus.car.lamps.flash, group.busWest.lamps.flash]
  })
  assert.deepEqual(approach, [-1, -1])
  await capture('halte', [250, -2.3, 1.5], [265, -5.3, 1.35])
}
