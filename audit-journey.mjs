import assert from 'node:assert/strict'
import { danarHadi, jawaGambir } from './src/passing-zones.mjs'

export async function auditJourney(p, shots, scenario) {
  const step = (t = 0) => p.evaluate((t) => journey.step(t), t)
  const key = (k) => p.keyboard.press(k)
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  await p.addStyleTag({ content: '* { transition:none !important }' })
  const initial = await p.evaluate(() => {
    const { climate, density, trips } = journey
    climate.daylight.set(480, 0)
    climate.choose(0)
    journey.step(0.1)
    return { demand: density.value, wallet: trips.account.data }
  })
  assert.equal(initial.demand, 1)
  assert.equal(scenario, 'audit-map')
  const zones = [
    [danarHadi, 'Danar Hadi', 'danar'],
    [jawaGambir, 'Jawa 4–Gambir Anom', 'jawa'],
  ]
  {
    for (const [zone, label, name] of zones) {
      const busy = await p.evaluate((zone) => {
        const { traffic, tick, world } = journey
        for (let i = 0; i < 6000; i++) {
          tick(0.016)
          const car = traffic.find(
            (c) => !c.returnIn && !c.branch && c.offset === -2.05 && Math.abs(c.X - zone.arrival) < 0.25,
          )
          if (car) {
            journey.step()
            return { X: car.X, pose: world.mainAt(zone.arrival, -2.05), half: car.half, seconds: i * 0.016 }
          }
        }
      }, zone)
      assert(busy, label)
      await key('m')
      await p.getByRole('button', { name: label, exact: true }).click()
      const player = await step()
      const delta = Math.hypot(player.x - busy.pose[0], player.z - busy.pose[1])
      console.log(label, busy, delta)
      assert(delta > busy.half + 2.63 && delta < 26, label + ' • posisi tiba bertumpuk atau di luar ruas')
      await shot('tiba-' + name)
    }
    await key('x')
    const parked = await step(0.8)
    assert(parked.walking)
    const car = () =>
      p.evaluate(() => {
        const { x, z, angle } = journey.foot.parked
        return [x, z, angle]
      })
    const start = await car()
    for (const [zone, label, name] of zones) {
      await key('m')
      await p.getByRole('button', { name: label, exact: true }).click()
      const a = await step(0.1)
      assert(a.walking && Math.abs(a.x - zone.arrival) < 18)
      assert(await p.evaluate(() => journey.foot.free(journey.state.x, journey.state.z)))
      await shot('trotoar-' + name)
      await p.keyboard.down('w')
      const b = await step(0.5)
      await p.keyboard.up('w')
      const travel = Math.hypot(b.x - a.x, b.z - a.z)
      console.log('Jalan kaki', name, a.x, a.z, travel)
      assert(travel > 0.8)
      assert.deepEqual(await car(), start)
    }
    await key('r')
    await step(0.1)
    await key('x')
    const back = await step(0.8)
    assert(!back.walking && Math.hypot(back.x - start[0], back.z - start[1]) < 0.01)
    assert.deepEqual(await p.evaluate(() => journey.trips.account.data), initial.wallet)
  }
}
