import assert from 'node:assert/strict'

// Approach the kerb just ahead of the bus. Only stage the initial pose and
// queue. All movement, braking at the shelter boundary and exiting use touch.
export async function parkingRush(page, screenshots) {
  const session = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const stops = await page.evaluate(() => {
    const { bus, busStops, traffic, world, T, scene } = journey
    const bikes = traffic.filter((c) => c.half === 0.95).slice(0, 7)
    const cars = traffic.filter((c) => c.half === 2.17).slice(0, 8)
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, bus.car, ...bikes, ...cars)
    if (traffic.length !== 16) throw Error('Incomplete queue')
    const crowd = scene.children.find(
      (c) =>
        c.isInstancedMesh &&
        c.geometry.type === 'SphereGeometry' &&
        c.geometry.parameters.widthSegments === 10,
    )
    const passengers = [0, 1].map((i) => bus.car.g.getObjectByName('bus-passenger-' + i))
    window.stage = ([index, id, degrees]) => {
      const stop = busStops[index]
      const terminal = index === busStops.length - 1
      if (bus.current) bus.advance(10, 0, Infinity)
      if (!bus.wait(terminal ? busStops[index - 1] : stop)) throw Error(stop.name)
      if (terminal) {
        bus.advance(10, 0, Infinity)
        bus.car.X = journey.stopCenter(stop)
        bus.advance(0.1, 0, Infinity)
      }
      bikes.forEach((c, i) => Object.assign(c, { X: bus.car.X - 7 - i * 3.55, offset: -5.35, spd: 2 }))
      cars.forEach((c, i) => Object.assign(c, { X: bus.car.X - i * 6, offset: -2.05, spd: 2 }))
      const [x, z, a, b] = world.mainAt(stop.X, -8.95)
      const [, , , half, width] = journey.fleet[id]
      const rad = (Math.abs(degrees) * Math.PI) / 180
      const c = Math.cos(rad),
        s = Math.sin(rad)
      const dir = degrees > 0 ? -1 : 1
      const along = 3.2 + half * c - (width + 0.17) * s + 2 * c
      const side = 1.45 + half * s + (width + 0.17) * c + 2 * s
      journey.select(id)
      journey.spawn(
        x + a * along - b * side,
        z + b * along + a * side,
        dir * (a * c - b * s),
        dir * (b * c + a * s),
      )
      const start = journey.step(0.016)
      if (journey.clipsShelter(start.x, start.z, start.angle))
        throw Error('Invalid start ' + [index, id, degrees])
      return start
    }
    window.inspectParking = (until) => {
      const { parked: p } = journey.foot
      const mat = new T.Matrix4(),
        pos = new T.Vector3()
      const clearance = (x, z) => {
        const dx = x - p.x,
          dz = z - p.z,
          c = Math.cos(p.angle),
          s = Math.sin(p.angle)
        return Math.hypot(
          Math.max(0, Math.abs(dx * c - dz * s) - p.width - 0.17),
          Math.max(0, Math.abs(dx * s + dz * c) - p.half),
        )
      }
      let npc = Infinity,
        passenger = Infinity,
        seen = 0
      while (bus.dwell < until - 1e-6) {
        journey.step(Math.min(0.1, until - bus.dwell))
        if (!bus.current) throw Error('Bus left early')
        // Check the actual instanced body parts, including feet, arms and hands.
        for (let i = 0; i < crowd.count; i++) {
          crowd.getMatrixAt(i, mat)
          pos.setFromMatrixPosition(mat)
          npc = Math.min(npc, clearance(pos.x, pos.z) - mat.getMaxScaleOnAxis())
        }
        for (const actor of passengers) {
          if (!actor.visible || actor.position.x > -1.2) continue
          actor.getWorldPosition(pos)
          passenger = Math.min(passenger, clearance(pos.x, pos.z) - 0.4)
          seen++
        }
      }
      const stop = bus.current
      const [x, z, a, b] = world.mainAt(stop.X, -8.95)
      let fixture = Infinity
      for (const d of [-3, 3])
        for (const n of [-1, 1])
          fixture = Math.min(fixture, clearance(x + d * a - n * b, z + d * b + n * a) - 0.106)
      for (let i = -20; i <= 20; i++)
        fixture = Math.min(fixture, clearance(x + (i * a) / 10, z + (i * b) / 10) - 0.25)
      return { npc, passenger, seen, fixture, clear: !journey.clipsShelter(p.x, p.z, p.angle) }
    }
    return busStops
  })
  async function photo(label, portrait) {
    // A kerbside view of the steps and a high view of the parking angle.
    const hide = await page.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    await page.evaluate((portrait) => {
      const { cam, world, bus } = journey
      const [x, z, a, b] = world.mainAt(bus.current.X, -8.95)
      const at = (d, h, n) => [x + a * d - b * n, h, z + b * d + a * n]
      cam.position.set(...(portrait ? at(-6.1, 2.2, 1.87) : at(5.5, 10, 7)))
      cam.lookAt(...(portrait ? at(-0.5, 1.38, 1.95) : at(1.3, 0.4, 2.9)))
      journey.render()
    }, portrait)
    await page.screenshot({ path: screenshots + '/' + label + '.jpg', quality: 94 })
    await hide.evaluate((s) => s.remove())
  }
  for (const [width, height] of [
    [390, 780],
    [780, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => Math.abs(journey.cam.aspect - innerWidth / innerHeight) < 0.001)
    for (const [index, stop] of stops.entries()) {
      for (const id of [0, 6, 7]) {
        const degrees = width === 390 ? 18 : -34
        const label = [stop.key, width, id].join('-')
        const before = await page.evaluate((args) => stage(args), [index, id, degrees])
        const pad = page.locator('#touch [data-key="' + (degrees > 0 ? 'w' : 's') + '"]')
        const rect = await pad.boundingBox()
        await touch('touchStart', { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 })
        const after = await page.evaluate(() => journey.step(2))
        await touch('touchEnd')
        const travel = Math.hypot(after.x - before.x, after.z - before.z)
        assert(travel > 0.5 && after.velocity === 0, label + ' ' + JSON.stringify({ travel, after }))
        await page.locator('#interact').tap({ timeout: 15000 })
        assert((await page.evaluate(() => journey.step(0.6))).walking, label + ' exit')
        const checks = await page.evaluate(() => inspectParking(3.9))
        if (screenshots && id === (width === 390 ? 0 : index % 2 ? 6 : 7)) await photo(label, width === 390)
        const last = await page.evaluate(() => inspectParking(7.99))
        console.log(label, travel.toFixed(2), checks, last)
        for (const r of [checks, last])
          assert(r.clear && r.npc > 0 && r.passenger > 0 && r.fixture > 0 && r.seen > 0, label)
      }
    }
  }
}
