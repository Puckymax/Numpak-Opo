import assert from 'node:assert/strict'

import { danarHadi, jawaGambir } from './src/passing-zones.mjs'

export async function laneJourney(page, shots, east = false) {
  const zone = east ? jawaGambir : danarHadi
  const label = east ? 'Jawa 4–Gambir Anom' : 'Danar Hadi'
  await page.keyboard.press('m')
  await page.getByRole('button', { name: label, exact: true }).click()
  if (east && shots) {
    await page.evaluate(() => {
      journey.step()
      journey.render()
    })
    await page.screenshot({ path: shots + '/tiba.jpg', quality: 95 })
  }
  await page.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
  const photo = async (name, from, to) => {
    if (!shots) return
    await page.evaluate(
      ([from, to]) => {
        const { cam, world, activity } = journey
        journey.step()
        const at = ([d, s, y]) => {
          const [x, z] = world.mainAt(window.subject.X + d, s)
          return [x, y, z]
        }
        cam.position.set(...at(from))
        cam.lookAt(...at(to))
        world.show(cam.position.x, cam.position.z, journey.state.clock)
        activity(journey.state.clock, cam.position.x, cam.position.z, cam)
        journey.render()
      },
      [from, to],
    )
    await page.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  // First run from the actual map shortcut, using the original fleet.
  const setup = await page.evaluate((zone) => {
    window.arrival = zone.arrival
    window.finish = zone.finish
    const { traffic, climate } = journey
    climate.choose(0)
    climate.daylight.set(480, 0)
    window.subject = traffic.find(
      (c) => c.X >= arrival - 47 && c.X < arrival - 43 && c.lampKind === 'car' && !c.returnIn,
    )
    if (!subject) throw Error('Mobil awal tidak ditemukan di ' + arrival)
    const [px, pz] = journey.world.mainAt(arrival, -2.05)
    if (Math.hypot(journey.state.x - px, journey.state.z - pz) > 0.01)
      throw Error('Lokasi pintasan salah')
    window.begin = () => {
      window.stats = { warning: 0, flashes: 0, maxDelta: 0, minGap: Infinity }
      window.previous = subject.offset
      window.blink = 0
    }
    window.runUntil = (stage) => {
      const { tick, world, foot } = journey
      const c = subject
      for (let i = 0; i < 1250; i++) {
        tick(0.016)
        const lane = c.change?.offset ?? c.offset
        stats.maxDelta = Math.max(stats.maxDelta, Math.abs(lane - previous))
        previous = lane
        if (c.change) {
          if (c.X < zone.start || c.X + c.half > zone.finish) throw Error('Manuver di luar ruas')
          const side = Math.sign(c.change.to - c.offset)
          if (c.lamps.side !== side) throw Error('Sein salah arah')
          if (!c.change.moving) stats.warning += 0.016
          if (c.lamps.flash && !blink) stats.flashes++
          blink = c.lamps.flash
          const p = foot.position(c)
          if (
            Math.abs(p.x - c.g.position.x) + Math.abs(p.z - c.g.position.z) > 1e-6 ||
            p.angle !== c.g.rotation.y
          )
            throw Error('Posisi tabrakan')
        }
        const [px, pz] = world.mainAt(arrival, c.lampKind === 'car' ? -2.05 : -5.35)
        const [u, v, a, b] = world.mainAt(c.X, lane)
        const along = (px - u) * a + (pz - v) * b
        if (Math.abs(along) < c.half + 2.63) {
          const gap = Math.abs((pz - v) * a - (px - u) * b) - 1.02 - (c.half < 1 ? 0.42 : 1)
          stats.minGap = Math.min(gap, stats.minGap)
        }
        if (stage === 'signal' && c.change && !c.change.moving && c.lamps.flash) break
        if (stage === 'steer' && c.change?.distance >= 8 && c.lamps.flash) break
        if (stage === 'pass' && c.X >= arrival - 1) break
        if (stage === 'end' && c.X >= arrival + 12) break
        if (stage === 'returned' && !c.pass && !c.change) break
        if (i === 1249) throw Error(stage + JSON.stringify([stats, c.X, c.offset, c.lamps]))
      }
      return { ...stats, X: c.X, offset: c.offset, side: c.lamps.side, steer: c.change?.slope }
    }
    begin()
    return [
      journey.state.x,
      subject.spd,
      traffic
        .filter((c) => !c.returnIn && c.X > zone.start && c.X < zone.finish)
        .map((c) => [c.lampKind, c.X, c.offset]),
    ]
  }, zone)
  console.log(label, setup)
  async function pass(bike) {
    const name = bike ? 'motor' : 'mobil'
    const sample = (stage) => page.evaluate((stage) => runUntil(stage), stage)
    const start = await sample('signal')
    assert.equal(start.side, bike ? 1 : -1)
    await photo(name + '-sein', bike ? [-4.6, -5.8, 1.5] : [-6.8, -3.8, 1.7], [4, bike ? -5.3 : -2, 1])
    const turn = await sample('steer')
    assert(turn.warning >= 1.2 && turn.flashes >= 3 && Math.sign(turn.steer) === start.side)
    await photo(name + '-pindah', [-8, bike ? -6.7 : -1, 4.6], [6, -3.8, 0.5])
    await photo(name + '-atas', [-1, -1, 7.6], [0.6, -3.9, 0])
    await sample('pass')
    await photo(name + '-lewat', [10, -3.6, 3.2], [0, -3.6, 0.85])
    const result = await sample('end')
    console.log(name, result)
    assert(result.maxDelta < 0.05 && result.minGap > 0.85)
    assert.equal(result.offset, bike ? -2.05 : -5.35)
    assert.equal(result.side, 0)

    await page.evaluate(() => begin())
    const warning = await sample('signal')
    assert.equal(warning.side, -start.side)
    const gap = warning.X - zone.arrival - 2.63 - (bike ? 0.95 : 2.17)
    assert(gap >= 12)
    await photo(name + '-sein-kembali', bike ? [-5, -2.5, 1.6] : [-7, -3.4, 2], [
      3,
      bike ? -2.05 : -5.35,
      1,
    ])
    const merge = await sample('steer')
    assert(merge.warning >= 1.2 && merge.flashes >= 3 && Math.sign(merge.steer) === warning.side)
    await photo(name + '-kembali', [-7, bike ? -1 : -6.7, 4.2], [4, -3.7, 0.4])
    await photo(name + '-kembali-depan', [8, bike ? -5.9 : -1.6, 3.3], [-5, -3.7, 0.7])
    const done = await sample('returned')
    const bumper = done.X + (bike ? 0.95 : 2.17)
    const distance = (east ? -24 : -304) - bumper
    assert(bumper <= zone.finish)
    console.log(name + ' kembali', {
      gap,
      margin: zone.finish - bumper,
      distance,
      warning: done.warning,
      maxDelta: done.maxDelta,
      lane: done.offset,
    })
    assert(distance >= 33 && done.maxDelta < 0.05)
    assert.equal(done.offset, bike ? -5.35 : -2.05)
    assert.equal(done.side, 0)
    await photo(name + '-lurus', [-8, -3.7, 4.8], [7, -3.7, 0.3])
  }
  await pass(false)
  // Control the initial gaps, leaving steering, brakes and blinkers to the game.
  const closed = await page.evaluate(() => {
    const { traffic, tick } = journey
    const car = subject,
      bike = traffic.find((c) => !c.feeder && c.spd > 0 && c.lampKind === 'bike')
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, car, bike)
    Object.assign(car, { offset: -2.05, X: arrival - 44, spd: 8, lamps: null })
    Object.assign(bike, { offset: -5.35, X: arrival - 81, spd: 11, returnIn: 0, lamps: null })
    let signalled = false,
      cancelled = false
    for (let i = 0; i < 500; i++) {
      tick(0.016)
      if (car.lamps.side === -1) signalled = true
      if (signalled && !car.lamps.side) cancelled = true
      if (car.change?.moving || car.offset !== -2.05) throw Error('Memotong motor')
    }
    window.bike = bike
    return { signalled, cancelled, speed: car.lamps.speed, brake: car.lamps.brake, X: car.X }
  })
  console.log('Celah menutup', closed)
  assert(
    closed.signalled &&
      closed.cancelled &&
      closed.brake &&
      closed.speed < 0.1 &&
      closed.X < zone.arrival - 5,
  )
  await photo('batal', [-7, -4.8, 3.4], [4, -3.8, 0.45])
  const bst = await page.evaluate(() => {
    const { traffic, bus, busStops, tick } = journey
    bike.g.visible = false
    traffic.splice(0, traffic.length, bus.car)
    bus.wait(busStops[1])
    for (let i = 0; i < 3500 && bus.car.X < arrival - 53; i++) tick(0.016)
    Object.assign(subject, { X: arrival - 44, lamps: null })
    traffic.push(subject)
    for (let i = 0; i < 162; i++) {
      tick(0.016)
      if (subject.change) throw Error('Memotong BST')
    }
    return { bus: bus.car.X, car: subject.X, speed: bus.speed }
  })
  console.log('BST', bst)
  assert(bst.speed > 8 && Math.abs(bst.bus - bst.car) < 5)
  await photo('prioritas-bst', [14, -2, 4.6], [0, -3, 1])
  // Let a faster motorcycle catch up just as the car signals its return.
  // The obstacle leaves the road after being overtaken, freeing the inner lane.
  const abort = await page.evaluate(() => {
    const { traffic, world, tick, spawn, bus } = journey
    bus.car.g.visible = false
    traffic.splice(0, traffic.length, subject)
    Object.assign(subject, { X: arrival - 44, lamps: null, spd: 8 })
    for (let i = 0; i < 700 && subject.X < arrival + 16; i++) tick(0.016)
    if (!subject.pass || subject.change || subject.offset !== -5.35) throw Error('Belum melewati pemain')
    spawn(...world.mainAt(arrival, 10))
    Object.assign(bike, { X: subject.X - 36, offset: -2.05, spd: 11, lamps: null })
    traffic.push(bike)
    let frames = 0
    for (let i = 0; i < 160; i++) {
      tick(0.016)
      if (subject.lamps.side === 1) frames++
      if (subject.change?.moving || subject.offset !== -5.35) throw Error('Memotong lajur motor')
      if (!subject.pass) break
    }
    return { frames, cancelled: !subject.pass && !subject.change && !subject.lamps.side }
  })
  console.log('Batal kembali', abort)
  assert(abort.frames > 0 && abort.frames < 75 && abort.cancelled)
  const stayed = await page.evaluate(() => {
    for (let i = 0; i < 258; i++) {
      journey.tick(0.016)
      if (subject.change || subject.offset !== -5.35 || subject.lamps.side) return false
    }
    return true
  })
  assert(stayed)
  await photo('batal-kembali', [7, -4.2, 1.8], [-5, -3.5, 0.35])
  const near = await page.evaluate(() => {
    const { traffic, world, spawn, tick } = journey
    bike.g.visible = false
    traffic.splice(0, traffic.length, subject)
    Object.assign(subject, { offset: -2.05, X: finish - 61, lamps: null })
    spawn(...world.mainAt(finish - 17, -2.05))
    let passed = false
    for (let i = 0; i < 750 && subject.X < finish + 3; i++) {
      tick(0.016)
      if (subject.lamps.side === 1) throw Error('Sein kembali dekat zebra cross')
      if (subject.offset === -5.35) passed = true
    }
    return (
      passed && subject.X >= finish + 3 && subject.offset === -5.35 && !subject.change && !subject.pass
    )
  })
  assert(near)
  await photo(east ? 'dekat-akses' : 'dekat-zebra', [-10, -3.2, 4.5], [5, -3, 0.65])
  await page.evaluate(() => {
    const { traffic, world, spawn, toFoot, climate } = journey
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, bike)
    Object.assign(bike, { X: arrival - 44, offset: -5.35, spd: 8, lamps: null, returnIn: 0, demand: 0 })
    spawn(...world.mainAt(arrival, -5.35))
    const [u, v] = world.mainAt(arrival, -10)
    toFoot(u, v, Math.PI)
    climate.daylight.set(1140, 0)
    climate.choose(2)
    window.subject = bike
    begin()
  })
  if (east) {
    // Use the same map button while parked. Check the pavement in the
    // collision model and walk forward to catch spawns inside shop fronts.
    await page.keyboard.press('m')
    await page.locator('#jawaGambir').evaluate(button => button.click())
    const sidewalk = await page.evaluate(() => {
      const { x, z, walking } = journey.step()
      const { foot, world } = journey
      const [u, v] = world.mainAt(arrival, -5.35)
      return {
        x, z, walking, free: foot.free(x, z), first: foot.first,
        parked: Math.hypot(foot.parked.x - u, foot.parked.z - v),
      }
    })
    assert(sidewalk.walking && sidewalk.first && sidewalk.free && sidewalk.parked < .01)
    console.log('Trotoar', sidewalk)
  }
  await pass(true)
  // A pedestrian steps into the destination after the rider has committed.
  const hold = await page.evaluate(() => {
    const { tick, world, spawn } = journey
    window.pavement = [journey.state.x, journey.state.z, 1, 0]
    Object.assign(bike, { X: arrival - 44, offset: -5.35, lamps: null })
    for (let i = 0; i < 260 && !(bike.change?.distance >= 5); i++) tick(0.016)
    if (!bike.change?.moving) throw Error('Motor tidak mulai berbelok')
    spawn(...world.mainAt(bike.X + 9, -2.05))
    for (let i = 0; i < 300 && bike.lamps.speed > 0; i++) tick(0.016)
    const lateral = bike.change?.offset
    const X = bike.X
    for (let i = 0; i < 80; i++) tick(0.016)
    return {
      lateral,
      X,
      deltaX: bike.X - X,
      deltaSide: bike.change?.offset - lateral,
      room: bike.lamps.room,
      speed: bike.lamps.speed,
      stationary: bike.X === X && bike.change?.offset === lateral,
      brake: bike.lamps.brake,
    }
  })
  console.log('Menunggu pejalan kaki', hold)
  assert(hold.stationary && hold.brake && hold.lateral > -5.35 && hold.lateral < -2.05)
  await photo('pejalan-kaki', [-5, -2.7, 3.5], [3, -3, 0.7])
  const cleared = await page.evaluate(() => {
    journey.spawn(...pavement)
    const timeline = []
    let passed = false
    for (let i = 0; i < 950; i++) {
      journey.tick(0.016)
      const phase = bike.change ? (bike.change.moving ? 'belok' : 'sein') : 'lurus'
      if (i === 549 || timeline.at(-1)?.phase !== phase)
        timeline.push({ step: i + 1, phase, X: bike.X, lane: bike.offset })
      if (i < 550 && bike.offset === -2.05 && !bike.change && bike.X > arrival + 4) passed = true
      if (passed && !bike.change && bike.offset === -5.35) break
    }
    return { passed, timeline, lane: bike.offset, finished: !bike.pass && !bike.change }
  })
  console.log('Sesudah pejalan kaki', cleared)
  assert(cleared.passed && cleared.finished && cleared.lane === -5.35)
  if (east) {
    await page.keyboard.press('m')
    await page.locator('#jawaGambir').evaluate(button => button.click())
    const start = await page.evaluate(() => journey.step())
    await page.keyboard.down('w')
    const end = await page.evaluate(() => journey.step(.5))
    await page.keyboard.up('w')
    const distance = Math.hypot(end.x - start.x, end.z - start.z)
    console.log('Berjalan di trotoar', distance)
    assert(end.walking && distance > .65)
  }
}
