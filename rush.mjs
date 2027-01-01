// Deterministic load test inside the journey.mjs test bundle only. All actors use
// production physics. Stage three queues and a car parked across the two east lanes.
import assert from 'node:assert/strict'

export async function rush(page, screenshots) {
  const setup = await page.evaluate(() => {
    const { traffic, bus, busStops, world, foot } = journey
    const crossing = world.lights.crossings.find((c) => c.X === 204)
    const cars = traffic.filter((c) => c.half === 2.17)
    const bikes = traffic.filter((c) => c.half === 0.95)
    const cabs = traffic.filter((c) => c.parts?.cab && !c.rank)
    const west = traffic.find((c) => c.stops && c.spd < 0)
    const lanes = [
      [bus.car, bikes[0], cabs[0], bikes[1], bikes[2], cabs[1], bikes[3], cabs[2]],
      cars.slice(0, 8),
      [west, ...cars.slice(8, 15)],
    ]
    bus.wait(busStops[2])
    bus.advance(10, 0, Infinity)
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, ...lanes.flat())
    lanes.forEach((lane, i) => {
      const dir = i === 2 ? -1 : 1
      let edge = crossing.X - dir * 5
      for (const c of lane) {
        c.X = edge - dir * c.half
        c.offset = i === 0 ? (c === bus.car ? -4.84 : -5.35) : i === 1 ? -2.05 : 1.55
        c.spd = dir * Math.abs(c.spd)
        edge = c.X - dir * (c.half + 1.65)
      }
    })
    journey.parkAcross()
    journey.step(0.1)
    window.queue = { lanes, crossing, minGap: Infinity, walked: false, stoppedOnCrossing: false }
    return [traffic.length, !!foot.parked]
  })
  assert.deepEqual(setup, [24, true])

  const advance = (seconds) =>
    page.evaluate((seconds) => {
      const { lanes, crossing } = queue
      for (let i = 0; i < seconds * 10; i++) {
        journey.step(0.1)
        if (crossing.walkers.some((w) => w.walking)) queue.walked = true
        for (const lane of lanes) {
          for (const [k, car] of lane.entries()) {
            if (k) {
              const lead = lane[k - 1]
              const gap = (lead.X - car.X) * Math.sign(car.spd) - car.half - lead.half
              queue.minGap = Math.min(queue.minGap, gap)
            }
            if (
              Math.abs(car.X - crossing.X) < car.half + 1.7 &&
              (crossing.walkers.some((w) => w.walking) || car.previousX === car.X)
            )
              queue.stoppedOnCrossing = true
            car.previousX = car.X
          }
        }
      }
      return {
        heads: lanes.map((lane) => lane[0].X),
        cleared: lanes.flat().filter((c) => (c.X - crossing.X) * Math.sign(c.spd) > c.half + 2).length,
        minGap: queue.minGap,
        walked: queue.walked,
        conflict: queue.stoppedOnCrossing,
      }
    }, seconds)
  const shot = async (name, reverse) => {
    if (!screenshots) return
    await page.evaluate((reverse) => {
      const { world, cam } = journey
      const [x, z] = world.mainAt(reverse ? 173 : 216, reverse ? -2 : 2.7)
      const [u, v] = world.mainAt(reverse ? 201 : 189, -2)
      cam.position.set(x, reverse ? 5.4 : 8.3, z)
      cam.lookAt(u, 1, v)
      journey.render()
    }, reverse)
    await page.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
  }
  await advance(2)
  await shot('jam-crossing', false)
  const held = await advance(16)
  console.log('Blocked', held)
  assert(held.walked && !held.conflict)
  assert(held.heads[0] < 197 && held.heads[1] < 199)
  await shot('jam-queue', true)
  await page.evaluate(() => journey.clearParking())
  const result = await advance(105)
  console.log('Released', result)
  assert(result.minGap >= 1.09 && !result.conflict)
  assert.equal(result.cleared, 24)
}
