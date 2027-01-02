import assert from 'node:assert/strict'

export async function corridorJourney(page, shots) {
  await page.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
  const data = await page.evaluate(() => {
    const { world, traffic, climate } = journey
    const { branch, exit } = world.lights
    const west = world.lights.crossings.find((c) => c.branch)
    const east = world.lights.crossings.find((c) => c.inbound)
    window.probe = { branch, exit, west, east }
    const blocked = []
    for (const [name, path, start, end] of [
      ['gatot', branch.right.path, -112, branch.right.path.end],
      ['teuku', exit, 0, 235],
    ]) {
      for (let d = start; d < end; d += 0.5) {
        const [x, z] = path.at(d)
        if (world.blocked(x, z, 1) || world.furniture.blocked(x, z, 1))
          blocked.push([name, d, world.blocked(x, z, 1)])
      }
    }
    climate.daylight.set(917, 0)
    return { blocked }
  })
  console.log('Hambatan', data)
  const events = await page.evaluate((shots) => {
    const { traffic, tick, bus, line, network, world } = journey
    const { west, east, branch, exit } = probe
    line.waitAt(network.stations[3], 'city')
    let maxExtra = 0,
      north = 0,
      south = 0,
      depart = 0,
      locked = 0,
      extended = 0
    const seen = []
    for (let i = 0; i < 15000; i++) {
      const counts = () => [
        traffic.filter((t) => t.branch && !t.right).length,
        traffic.filter((t) => t.branch && t.right).length,
        traffic.filter((t) => t.depart).length,
      ]
      const [n, s, d] = counts()
      tick(0.016)
      const [n1, s1, d1] = counts()
      if (n1 < n) {
        north++
        seen.push(['utara', i])
      }
      if (s1 < s) {
        south++
        seen.push(['selatan', i])
      }
      if (d1 > d) {
        depart++
        seen.push(['keluar', i])
      }
      if (branch.right.gate.trainWaiting) locked++
      if (world.lights.flow.extend) extended++
      maxExtra = Math.max(maxExtra, east.greenExtension)
      if (
        branch.right.light === 0 &&
        (branch.light !== 2 || west.light !== 2 || west.inProgress || branch.right.gate.trainWaiting)
      )
        throw Error('Konflik sinyal')
      for (const car of traffic) {
        if (car.right && car.branch?.entered) {
          const [x, z] = branch.right.path.at(car.branch.d)
          if (line.blocks(x, z, car.half) || west.light !== 2 || west.inProgress) throw Error('Konflik rel')
        }
        if (car.depart?.d < 6 && east.inProgress) throw Error('Konflik keluar')
      }
    }
    return { north, south, depart, locked, extended, maxExtra, bus: bus.car.X, seen }
  }, !!shots)
  console.log('Hasil', events)
  assert(
    events.north >= 3 &&
      events.south >= 2 &&
      events.depart &&
      events.locked &&
      events.maxExtra > 0 &&
      events.maxExtra <= 7,
  )
  if (shots) {
    const photo = async (name, road, eye, focus, frame) => {
      const result = await page.evaluate(
        ([name, road, eye, focus, frame]) => {
          const { world, traffic, climate, cam } = journey
          const { branch, exit } = probe
          const at = ([d, s, y]) => {
            const [x, z] = road === 'south' ? branch.right.at(d, s) : world.mainAt(d, s)
            return [x, y, z]
          }
          for (let i = 0; i < 11000; i++) {
            const turn = traffic.find((c) => c.right && c.branch?.entered)
            const leave = traffic.find((c) => c.depart && c.depart.d < exit.length)
            if (
              (frame === 'queue' && traffic.some((c) => c.right && c.branch?.d >= -2 && c.lamps.brake)) ||
              (frame === 'rail' &&
                branch.right.gate.trainWaiting &&
                journey.line.blocks(...branch.right.gate.at(), 0.3)) ||
              (frame === 'turn' && turn?.branch.d > 11 && turn.lamps.flash === 1) ||
              (frame === 'exit' && leave?.depart.d > 4.8 && leave.lamps.flash === -1) ||
              (frame === 'rain' && turn?.branch.d > 14 && turn.half > 1) ||
              (frame === 'above' && branch.right.light === 0)
            )
              break
            if (i === 10999) throw Error('Gagal foto ' + name)
            journey.tick(0.016)
          }
          if (frame === 'rain') {
            climate.daylight.set(1150, 0)
            climate.choose(2)
          }
          journey.step()
          cam.position.set(...at(eye))
          cam.lookAt(...at(focus))
          world.show(cam.position.x, cam.position.z)
          return [journey.state.clock, branch.light, branch.right.light, journey.render()]
        },
        [name, road, eye, focus, frame],
      )
      console.log(name, result)
      await page.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
    }
    await page.evaluate(() => journey.line.waitAt(journey.network.stations[3], 'city'))
    await photo('gatot', 'south', [-36, 1.55, 3.2], [-9, 1, 2.4], 'queue')
    await photo('batara', 'south', [-26, -1.55, 2.75], [1, 1, 2.2], 'rail')
    await photo('teuku', 'main', [352, -20, 3.4], [348, -7.8, 1.3], 'exit')
    await photo('simpang', 'main', [230, 17, 15], [211, 1, 0], 'above')
    await photo('kanan', 'main', [226, -3.5, 2.6], [211, 2, 1.2], 'turn')
    await photo('malam', 'main', [226, -5, 2.3], [212, 1.7, 1.2], 'rain')
  }
  assert.deepEqual(data.blocked, [])
}

// Block the curb lane at the downstream signal. Stage production vehicles
// bumper-to-bumper back to the keep-clear area. The BST departs normally.
export async function spillbackJourney(page, shots) {
  await page.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
  const held = await page.evaluate(() => {
    const { world, bus, traffic, line, network, busStops, resetAt, tick } = journey
    resetAt(80)
    bus.wait(busStops[2])
    line.waitAt(network.stations[3], 'city')
    const cars = traffic.filter((c) => !c.feeder && c.lampKind === 'car')
    const bikes = traffic.filter((c) => !c.feeder && c.lampKind === 'bike')
    const lane = [...cars, ...bikes.slice(0, 3), bus.car]
    const passing = bikes[3]
    const west = world.lights.crossings.find((c) => c.branch)
    const east = world.lights.crossings.find((c) => c.inbound)
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, ...lane, passing)
    let edge = 337.17
    for (const c of lane.slice(0, -1)) {
      c.X = edge - c.half
      c.spd = c === cars[0] ? 0 : 9
      c.offset = -5.35
      edge = c.X - c.half - 1.12
    }
    Object.assign(passing, { offset: -2.05, X: 185, spd: 9 })
    const cleared = new Set()
    const stats = { minGap: Infinity, train: false, blocked: false, walked: false, stopped: false }
    window.runLink = (seconds) => {
      for (let i = 0; i < seconds / 0.016; i++) {
        tick(0.016)
        stats.train ||= west.branch.right.gate.trainWaiting
        stats.blocked ||= world.lights.flow.blocked(-5.35)
        stats.walked ||= west.walkers.some((w) => w.walking)
        for (const [k, c] of lane.entries()) {
          if (c.X > east.X + c.half + 2) cleared.add(c)
          if (k > 0 && !cleared.has(lane[k - 1]))
            stats.minGap = Math.min(stats.minGap, lane[k - 1].X - c.X - lane[k - 1].half - c.half)
          for (const light of [west, east]) {
            if (Math.abs(c.X - light.X) < c.half + 1.65 && (light.inProgress || c.X === c.prevX))
              stats.stopped = true
          }
          c.prevX = c.X
        }
        if (cleared.size === lane.length) break
      }
      return { ...stats, count: lane.length, passed: cleared.size, inner: passing.X, bus: bus.car.X }
    }
    return runLink(47)
  })
  console.log('Tertahan', held)
  assert(
    held.passed === 0 &&
      held.blocked &&
      held.train &&
      held.walked &&
      !held.stopped &&
      held.bus < 197 &&
      held.inner > 230,
  )
  if (shots) {
    await page.evaluate(() => {
      const { cam, world } = journey
      journey.step()
      const [x, z] = world.mainAt(177, 6)
      const [u, v] = world.mainAt(242, -5)
      cam.position.set(x, 12, z)
      cam.lookAt(u, 1, v)
      world.show(x, z)
      journey.render()
    })
    await page.screenshot({ path: shots + '/padat.jpg', quality: 95 })
  }
  const released = await page.evaluate(() => {
    journey.traffic[0].spd = 9
    return runLink(190)
  })
  console.log('Terurai', released)
  assert.equal(released.count, 24)
  assert.equal(released.passed, released.count)
  assert(released.minGap >= 1.099 && !released.stopped)
}
