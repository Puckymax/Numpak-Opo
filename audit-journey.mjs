import { fuelCost, level } from './src/fuel.mjs'
import { validFireReceipt } from './src/fire.mjs'
import { validCourierReceipt } from './src/courier.mjs'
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
  const zones = [
    [danarHadi, 'Danar Hadi', 'danar'],
    [jawaGambir, 'Jawa 4–Gambir Anom', 'jawa'],
  ]
  if (scenario === 'audit-map') {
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
    return
  }
  const click = (selector) => p.locator(selector).click({ timeout: 10000 })
  const account = () => p.evaluate(() => journey.trips.account.data)
  const drive = (X) => p.evaluate((X) => journey.cycleJob(X), X)
  const checkReceipt = async (valid, id) => {
    const saved = await account(),
      receipt = saved.history[0]
    console.log('Transaksi', receipt)
    assert(valid(receipt) && receipt.job === id)
    assert.equal(saved.count, initial.wallet.count + 1)
    assert.equal(saved.balance, initial.wallet.balance + receipt.total)
    await p.reload()
    await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
    assert.deepEqual(await account(), saved)
  }
  if (scenario === 'audit-courier') {
    await key('4')
    await click('#jobCourier')
    await click('[data-route-id="3"]')
    await click('#routeGo')
    await step(0.1)
    for (let i = 0; i < 4; i++) {
      if (i === 2) {
        const mid = await drive(jawaGambir.arrival)
        assert(mid.x > jawaGambir.start && mid.x < jawaGambir.finish && mid.velocity === 0)
        await key('m')
        assert.equal(await p.locator('#jawaGambir,#danarHadi').count(), 0)
        await click('#rideOn')
        await step(5)
        await shot('kurir-jawa')
      }
      const stop = await drive()
      if (i === 1) {
        assert(stop.x > danarHadi.start && stop.x < danarHadi.finish)
        await step(5)
        await shot('kurir-danar')
      }
      assert.equal(stop.velocity, 0)
      assert(await p.locator('#fare.ready').count())
      assert.deepEqual(await account(), initial.wallet)
      assert.equal(await p.evaluate(() => journey.courier.index), i)
      await key('b')
      await step(0.1)
    }
    await shot('kurir-struk')
    await checkReceipt(validCourierReceipt, 3)
    return
  }
  await p.evaluate(() => {
    journey.climate.daylight.set(1020, 0)
    journey.climate.choose(2)
    journey.step(0.6)
  })
  assert(await p.evaluate(() => journey.density.value === 1 && journey.climate.moisture > 0))
  if (scenario === 'audit-park') {
    for (const [zone, label, name] of zones) {
      const visit = async () => {
        await key('m')
        await p.getByRole('button', { name: label, exact: true }).click()
        return step(0.1)
      }
      const parked = await visit()
      assert(!parked.walking && Math.abs(parked.x - zone.arrival) < 26)
      await key('x')
      assert((await step(0.8)).walking)
      const walker = await visit()
      assert(walker.walking && Math.abs(walker.x - zone.arrival) < 18)
      const checks = await p.evaluate(sampleParking, 4.8)
      console.log(label, checks)
      await shot('hujan-' + name)
      const result = await p.evaluate(sampleParking, 40)
      console.log(label, result)
      assert(result.seen > 0 && result.minCar > 0 && result.minWalker > 0)
      if (shots) {
        // Keep the original traffic and move the test camera only.
        const style = await p.addStyleTag({ content: 'body > :not(#game){visibility:hidden!important}' })
        await p.evaluate(() => {
          const { foot, cam, world, state, activity } = journey
          const { x, z } = foot.parked
          const [u, v] = world.mainAt(x - 10, 1.5)
          cam.position.set(u, 5.8, v)
          cam.lookAt(x, 1, z - 2)
          world.show(u, v, state.clock)
          activity(state.clock, u, v, cam)
        })
        await shot('parkir-' + name)
        await style.evaluate((el) => el.remove())
      }
      await key('r')
      await step(0.1)
      await key('x')
      const back = await step(0.8)
      assert(!back.walking && Math.hypot(parked.x - back.x, parked.z - back.z) < 0.01)
      // Keep tracking the same driver after the parked car rejoins traffic.
      await p.keyboard.down('w')
      const release = await p.evaluate(() => {
        const { x } = journey.state
        const driver = journey.traffic.find(
          (c) =>
            !c.returnIn &&
            !c.branch &&
            c.offset === -2.05 &&
            c.spd > 0 &&
            c.X < x &&
            x - c.X < 8 &&
            c.lamps?.speed < 0.1,
        )
        if (!driver) throw Error('Tidak ada kendaraan menunggu di belakang')
        const start = driver.X
        const end = journey.step(1.6)
        return { player: end.x - x, driver: driver.X - start, speed: driver.lamps.speed }
      })
      await p.keyboard.up('w')
      console.log('Antrean bergerak', name, release)
      assert(release.player > 5 && release.driver > 1 && release.speed > 0)
    }
    // Fuel consumption is committed to the same save when the car stops.
    await p.keyboard.down('Space')
    assert.equal((await step(1)).velocity, 0)
    await p.keyboard.up('Space')
    const { fuel, ...wallet } = await account()
    assert.deepEqual(wallet, initial.wallet)
    assert.equal(fuelCost(fuel), 0)
    const used = level(initial.wallet.fuel, 0) - level(fuel, 0)
    console.log('Konsumsi Sport GT (ml)', used)
    assert(used > 0 && used < 100)
    return
  }
  if (scenario === 'audit-fire') {
    await key('4')
    await click('#jobFire')
    await click('[data-call="1"]')
    await click('#fireGo')
    await step(0.1)
    await key('h')
    await step(0.1)
    assert.equal(await p.getAttribute('#siren', 'aria-pressed'), 'true')
    const west = await drive(danarHadi.arrival)
    assert(west.x > danarHadi.start && west.x < danarHadi.finish)
    await shot('respons-danar')
    const stop = await drive()
    console.log('Damkar', stop)
    assert(stop.x > jawaGambir.start && stop.x < jawaGambir.finish && stop.velocity === 0)
    await key('x')
    assert((await step(0.8)).walking)
    await key('m')
    assert.equal(await p.locator('#jawaGambir,#danarHadi').count(), 0)
    await click('#callResume')
    await p.keyboard.down('b')
    console.log('Semprot', await p.evaluate(sampleParking, 2))
    assert(await p.evaluate(() => journey.fire.current.spraying))
    await shot('selang')
    const rescue = await p.evaluate(sampleParking, 10)
    console.log('Pemadaman', rescue)
    assert(rescue.seen > 0 && rescue.minCar > 0 && rescue.minWalker > 0)
    await p.keyboard.up('b')
    assert.equal(await p.evaluate(() => journey.fire.current.phase), 'rescue')
    for (let i = 0; i < 2; i++) {
      const range = await p.evaluate(() => {
        const { state, fire, world } = journey
        const { at, meters } = fire.status(state.x, state.z, 0)
        if (meters > 4) journey.walk(world.mainAt(at[0], -5.55))
        return fire.status(journey.state.x, journey.state.z, 0).meters
      })
      assert(range <= 4)
      assert.deepEqual(await account(), initial.wallet)
      if (i === 1) await shot('evakuasi')
      await key('x')
      await step(0.1)
    }
    await shot('damkar-struk')
    await checkReceipt(validFireReceipt, 1)
    return
  }
  assert.fail(scenario)
}

// Separation along both vehicles' local axes. A negative maximum means
// the two oriented footprints overlap. Use the rendered pose during turns.
function sampleParking(seconds) {
  const { foot, traffic, density, tick } = journey
  const player = journey.state
  const parked = foot.parked
  if (!player.walking || !parked || density.value !== 1) throw Error('Pemain atau jam sibuk tidak aktif')
  const axes = (angle) => [
    [Math.sin(angle), Math.cos(angle)],
    [Math.cos(angle), -Math.sin(angle)],
  ]
  const dot = ([x, z], [u, v]) => x * u + z * v
  const project = (axis, pair, half, width) =>
    Math.abs(dot(axis, pair[0])) * half + Math.abs(dot(axis, pair[1])) * width
  const carAxes = axes(parked.angle)
  let minWalker = Infinity,
    minCar = Infinity
  const seen = new Set()
  const frames = Math.round(seconds / 0.016)
  for (let frame = 0; frame < frames; frame++) {
    tick(0.016)
    for (const c of traffic) {
      if (c.returnIn || c.branch || c.depart || Math.abs(c.X - parked.x) > 32) continue
      const { x, z } = c.g.position
      seen.add(c)
      const width = c.stops ? 1.31 : c.parts?.cab ? 0.76 : c.half < 1 ? 0.46 : 1
      const basis = axes(c.g.rotation.y)
      const delta = [x - parked.x, z - parked.z]
      const gap = Math.max(
        ...[...basis, ...carAxes].map(
          (axis) =>
            Math.abs(dot(axis, delta)) -
            project(axis, basis, c.half, width) -
            project(axis, carAxes, parked.half, parked.width),
        ),
      )
      const toWalker = [x - player.x, z - player.z]
      const clearance =
        Math.hypot(
          Math.max(0, Math.abs(dot(toWalker, basis[0])) - c.half),
          Math.max(0, Math.abs(dot(toWalker, basis[1])) - width),
        ) - 0.29
      if (gap < 0 || clearance < 0)
        throw Error(
          'Bertumpuk ' +
            JSON.stringify({
              frame,
              gap,
              clearance,
              x,
              z,
              X: c.X,
              offset: c.offset,
              kind: c.lampKind,
              player,
              park: [parked.x, parked.z],
            }),
        )
      minWalker = Math.min(minWalker, clearance)
      minCar = Math.min(minCar, gap)
    }
  }
  journey.step()
  return { minCar, minWalker, frames, seen: seen.size }
}
