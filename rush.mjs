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

// Stage departures at each shelter without waiting for a full route circuit.
// The automatic service and following vehicles use the normal traffic step.
export async function shelters(page, screenshots) {
  const stops = await page.evaluate(() => {
    const { bus, traffic, busStops } = journey
    const cars = traffic.filter((c) => c.half === 2.17)
    const bikes = traffic.filter((c) => c.half === 0.95)
    for (const c of traffic) c.g.visible = false
    window.lanes = [[bus.car, ...bikes.slice(0, 7)], cars.slice(0, 8)]
    traffic.splice(0, traffic.length, ...lanes.flat())
    return busStops
  })
  for (const [i, stop] of stops.entries()) {
    const result = await page.evaluate((i) => {
      const { bus, busStops, traffic, foot, world, cam } = journey
      const stop = busStops[i]
      const X = stop.X
      // Gladag is a terminal. Bring the empty service in from Pasar Pon.
      const terminal = i === busStops.length - 1
      if (!bus.wait(terminal ? busStops[i - 1] : stop)) throw Error(stop.name)
      if (terminal) {
        bus.advance(10, 0, Infinity)
        bus.car.X = journey.stopCenter(stop)
        bus.advance(0.1, 0, Infinity)
      }
      if (bus.current !== stop) throw Error('Wrong stop')
      for (const [j, lane] of lanes.entries()) {
        let edge = bus.car.X + bus.car.half
        for (const car of lane) {
          car.X = edge - car.half
          car.offset = j ? -2.05 : car === bus.car ? -4.84 : -5.35
          car.spd = Math.abs(car.spd)
          edge = car.X - car.half - 1.65
        }
      }
      journey.parkAcross(X + 9)
      let gap = Infinity
      for (let k = 0; k < 180; k++) {
        journey.step(0.1)
        for (const lane of lanes)
          for (let j = 1; j < lane.length; j++) {
            const a = lane[j - 1],
              b = lane[j]
            gap = Math.min(gap, a.X - b.X - a.half - b.half)
          }
      }
      const [x, z] = world.mainAt(X - 12, -6.6)
      const [u, v] = world.mainAt(X + 4, -8.8)
      cam.position.set(x, 2.1, z)
      cam.lookAt(u, 2, v)
      world.show(x, z)
      journey.render()
      return {
        parked: !!foot.parked,
        gap,
        count: traffic.length,
        distance: lanes.map(([c]) => X + 9 - c.X - c.half),
        speed: bus.speed,
      }
    }, i)
    console.log(stop.name, result)
    assert.equal(result.count, 16)
    assert(result.parked && result.gap >= 1.09 && result.speed < 0.01)
    assert(result.distance.every((d) => d > 0 && d < 4))
    if (screenshots) await page.screenshot({ path: screenshots + '/' + stop.key + '.jpg', quality: 94 })
    const cleared = await page.evaluate((X) => {
      journey.clearParking()
      // At Gladag the leading vehicles can wrap to the western edge.
      const passed = new Set()
      for (let j = 0; j < 350 && passed.size < journey.traffic.length; j++) {
        journey.step(0.1)
        for (const c of journey.traffic) if (c.X - c.half > X + 9) passed.add(c)
      }
      return passed.size
    }, stop.X)
    assert.equal(cleared, 16, stop.name)
  }
}

// Test interaction through the same keys as the player. Re-stage two slow
// traffic lanes for each door, so later tests do not inherit an empty street.
export async function doors(page, screenshots) {
  const count = await page.evaluate(() => {
    const { traffic, bus } = journey
    const cars = traffic.filter((c) => c.half === 2.17).slice(0, 8)
    const bikes = traffic.filter((c) => c.half === 0.95).slice(0, 8)
    const extra = bikes.pop()
    window.railTraffic = () => {
      bus.car.g.visible = false
      bikes.push(extra)
      traffic.splice(0, 1, extra)
    }
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, bus.car, ...bikes, ...cars)
    window.queueAt = (X) => {
      let edge = X - 5.5
      for (const lane of [bikes, cars]) {
        for (const c of lane) {
          c.X = edge - c.half
          c.spd = 1.5
          c.offset = lane === bikes ? -5.35 : -2.05
          edge = c.X - c.half - 1.65
        }
        edge = X + 5
      }
    }
    window.nearby = (X) => traffic.filter((c) => Math.abs(c.X - X) < 55).length
    return traffic.length
  })
  assert.equal(count, 16)
  const press = (key) => page.keyboard.press(key)
  const photo = async (name) => {
    if (!screenshots) return
    await page.evaluate(() => journey.render())
    await page.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 92 })
  }
  for (const i of [0, 1, 2, 3]) {
    for (const door of [0, 1]) {
      const label = 'BST ' + i + '/' + door
      const ready = await page.evaluate(
        ([i, door]) => {
          const { busStops, bus, foot, waitingPoints } = journey
          const stop = busStops[i]
          bus.wait(stop)
          queueAt(bus.car.X)
          const [x, z, a, b] = waitingPoints(stop)[door]
          journey.toFoot(x - a * 0.65, z - b * 0.65, Math.atan2(-a, -b))
          journey.step(1.1)
          journey.walk([x, z], false)
          const action = foot.action(journey.state.x, journey.state.z)
          return [action.type, action.door, foot.free(x, z), nearby(x)]
        },
        [i, door],
      )
      assert.deepEqual(ready, ['rideBus', door, true, 16], label)
      if (i === 2) await photo(door ? 'bst-tengah' : 'bst-depan')
      await press('x')
      assert.equal(await page.evaluate(() => journey.bus.role), 'passenger', label)
      await page.evaluate(() => journey.step(10))
      await press('e')
      // Let the service run to the next stop. Stage the queue once on
      // approach and leave it moving while the player gets off.
      const result = await page.evaluate(
        ([i, door]) => {
          const { bus, busStops, stopCenter, waitingPoints, foot } = journey
          const stop = busStops[i + 1]
          for (let k = 0; k < 120 && stopCenter(stop) - bus.car.X > 18; k++) journey.step(1)
          queueAt(bus.car.X)
          for (let k = 0; k < 15 && !foot.active; k++) journey.step(1)
          const [x, z, a, b] = waitingPoints(stop)[door]
          const s = journey.state
          const distance = Math.hypot(x - s.x, z - s.z)
          if (s.walking) journey.walk([x + a * 0.65, z + b * 0.65], false)
          return {
            arrived: bus.current === stop,
            walking: s.walking,
            clear: foot.free(s.x, s.z),
            distance,
            nearby: nearby(x),
          }
        },
        [i, door],
      )
      assert(
        result.arrived && result.walking && result.clear && result.distance < 1.5 && result.nearby >= 12,
        label + JSON.stringify(result),
      )
      console.log(label, result)
    }
  }
  await page.evaluate(() => railTraffic())
  for (const i of [0, 1, 2, 3]) {
    for (let door = 0; door < 6; door++) {
      const label = 'Rail ' + i + '/' + door
      const action = await page.evaluate(
        ([i, door]) => {
          const { train, line, coachPitch, doorOffset } = journey
          const p = train.platforms[i + 1]
          const back = (Math.floor(door / 2) + 0.5) * coachPitch + (door % 2 ? 1 : -1) * doorOffset
          queueAt(p.station.x - back)
          journey.toFoot(...p.at(back - 0.65), p.heading)
          if (line.current !== p.station) line.waitAt(p.station)
          for (let j = 0; j < 30 && !(line.current === p.station && line.canLeave); j++) journey.step(0.5)
          queueAt(p.station.x - back)
          const s = journey.walk(p.at(back), false)
          return nearby(s.x) === 16 && s.action
        },
        [i, door],
      )
      assert.equal(action, 'train', label)
      if (i === 2 && door === 5) await photo('kereta-akhir')
      await press('x')
      const departed = await page.evaluate(() => {
        journey.step(12)
        return journey.line.role === 'passenger' && !journey.line.current
      })
      assert(departed, label)
      await press('e')
      const ok = await page.evaluate(
        ([i, door]) => {
          const { train, line, coachPitch, doorOffset, foot } = journey
          const p = train.platforms[i + 2]
          const back = (Math.floor(door / 2) + 0.5) * coachPitch + (door % 2 ? 1 : -1) * doorOffset
          for (let k = 0; k < 75 && line.remaining > 28 && !line.current; k++) journey.step(2)
          queueAt(p.station.x - back)
          for (let k = 0; k < 15 && !foot.active; k++) journey.step(1)
          const s = journey.state
          const here = p.sample(s.x, s.z)
          if (
            !s.walking ||
            nearby(s.x) < 12 ||
            !here.nearDoor ||
            Math.abs(here.back - back) > 0.01 ||
            !foot.free(s.x, s.z, here.height)
          )
            return false
          return journey.walk(p.at(back + 0.65), false).deck
        },
        [i, door],
      )
      assert(ok, label)
    }
    console.log('Rail', i, 'all six doors OK')
  }
}
