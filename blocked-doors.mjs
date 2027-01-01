import assert from 'node:assert/strict'

// Ride from Ngarsopuro to Pasar Pon. Stage the parking, traffic queues
// and removal of the obstruction. Use touch input and production physics.
export async function blockedDoors(page, screenshots) {
  const step = (seconds = 0) => page.evaluate((t) => journey.step(t), seconds)
  const tap = async (selector) => {
    const button = page.locator(selector)
    const { width, height } = page.viewportSize()
    // Wait for the layout transition after rotation, then verify the whole
    // button is in bounds. Playwright tap checks the actual touch target.
    await button.evaluate((b) => Promise.all(b.getAnimations().map((a) => a.finished.catch(() => {}))))
    if (await button.evaluate((b) => !!b.closest('dialog'))) await button.scrollIntoViewIfNeeded()
    const r = await button.boundingBox()
    assert(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= height, selector)
    await button.tap({ timeout: 15000 })
    return step()
  }
  // Playwright tap covers buttons. A held direction and camera drag require
  // separate touch start, move and end events in Chromium.
  const session = await page.context().newCDPSession(page)
  const touch = (type, point) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: point ? [point] : [],
    })
  const moveOnFoot = async (key) => {
    const pad = page.locator('#footPad [data-key="' + key + '"]')
    const { x, y, width, height } = await pad.boundingBox()
    const before = await step()
    await touch('touchStart', { x: x + width / 2, y: y + height / 2 })
    const after = await step(0.2)
    await touch('touchEnd')
    const stopped = await step(0.2)
    assert(Math.hypot(before.x - after.x, before.z - after.z) > 0.3, 'walk away from open door')
    assert(Math.hypot(stopped.x - after.x, stopped.z - after.z) < 0.01, 'stop on release')
  }
  const photo = async (name) => {
    if (!screenshots) return
    await page.evaluate(() => journey.render())
    await page.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 93 })
  }
  await page.evaluate(() => {
    const { bus, traffic } = journey
    const cars = traffic.filter((c) => c.half === 2.17).slice(0, 8)
    const bikes = traffic.filter((c) => c.half === 0.95).slice(0, 7)
    for (const c of traffic) c.g.visible = false
    traffic.splice(0, traffic.length, bus.car, ...bikes, ...cars)
    window.formQueue = (X) => {
      bikes.forEach((c, i) => Object.assign(c, { X: X - 7 - i * 3.55, offset: -5.35, spd: 2 }))
      cars.forEach((c, i) => Object.assign(c, { X: X + 4 - i * 6, offset: -2.05, spd: 2 }))
    }
  })
  const status = () =>
    page.evaluate(() => {
      const { foot, bus, busStops, state, waitingPoints } = journey
      const points = waitingPoints(busStops[3])
      return {
        stop: bus.current?.name,
        role: bus.role,
        open: bus.door,
        speed: bus.speed,
        distances: points.map(([u, v]) => Math.hypot(u - state.x, v - state.z)),
        safe: state.walking && foot.free(state.x, state.z),
        action: state.action,
        button: document.querySelector('#alight').innerText,
        info: document.querySelector('#boarding').innerText,
      }
    })
  for (const [width, height] of [
    [390, 780],
    [780, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => Math.abs(journey.cam.aspect - innerWidth / innerHeight) < 0.001)
    for (const [blocked, cancel] of [
      [0, false],
      [1, false],
      [2, false],
      [2, true],
    ]) {
      const door = blocked === 2 ? Number(cancel) : blocked
      const label =
        width + ' • ' + (cancel ? 'batal dan berangkat' : ['depan', 'tengah', 'keduanya'][blocked])
      const setup = await page.evaluate(
        ([door, blocked]) => {
          const { busStops, waitingPoints, foot, stopCenter } = journey
          journey.parkAtDoor(3, blocked)
          const [u, v, a, b] = waitingPoints(busStops[2])[door]
          journey.toFoot(u, v, Math.atan2(-a, -b))
          formQueue(stopCenter(busStops[2]))
          journey.step(0.1)
          return [journey.state.action, ...waitingPoints(busStops[3]).map(([x, z]) => foot.free(x, z))]
        },
        [door, blocked],
      )
      assert.deepEqual(setup, ['waitBus', blocked === 1, blocked === 0], label)
      await tap('#interact')
      assert.equal((await step(1.2)).action, 'rideBus')
      assert.match(await page.innerText('#interact'), door ? /tengah/ : /depan/)
      await tap('#interact')
      await step(10)
      assert.equal(await page.innerText('#alight'), 'Pesan turun')
      await tap('#alight')
      assert.equal(await page.innerText('#alight'), 'Batal turun')
      await page.evaluate(() => {
        const { bus, busStops, stopCenter } = journey
        for (let i = 0; i < 45 && stopCenter(busStops[3]) - bus.car.X > 18; i++) journey.step(1)
        formQueue(bus.car.X)
        for (let i = 0; i < 30 && !bus.ready; i++) journey.step(0.5)
      })
      const result = await status()
      assert.equal(result.stop, 'Pasar Pon')
      if (blocked !== 2) {
        assert(result.safe && result.distances[1 - door] < 1.5, label)
        assert.equal(result.action, 'rideBus', label)
        await tap('[data-mode="bus"]')
        assert.match(await page.innerText('#bearing span'), /Pasar Pon.*Tiba/)
        assert.match(await page.innerText('#interact'), door ? /depan/ : /tengah/)
        await photo('turun-' + (door ? 'depan' : 'tengah') + '-' + width)
        await tap('#interact')
        assert.equal((await status()).role, 'passenger')
        await tap('#alight')
        assert((await status()).safe)
        await moveOnFoot(door ? 'w' : 's')
        console.log(label, '→ door', 1 - door, 'reboard and walk OK')
        continue
      }
      assert.equal(result.role, 'passenger')
      assert.equal(result.button, 'Batal turun')
      await step(12)
      const held = await status()
      assert.equal(held.open, 1)
      assert.equal(held.speed, 0)
      assert.equal(held.stop, 'Pasar Pon')
      assert.match(held.info, /terhalang/i)
      if (!cancel) {
        await tap('#railCamera')
        assert.match(await page.innerText('#railCamera'), /Luar/)
        const before = await page.evaluate(() => journey.cam.position.toArray())
        const x = width / 2,
          y = height / 2
        await touch('touchStart', { x, y })
        for (const dx of [20, 40, 60, 80, 100]) await touch('touchMove', { x: x + dx, y })
        await touch('touchEnd')
        await step(0.1)
        const after = await page.evaluate(() => journey.cam.position.toArray())
        assert(Math.hypot(after[0] - before[0], after[2] - before[2]) > 1, 'swipe camera')
        await photo('tertahan-' + width)
      }
      await tap('#alight')
      assert.equal(await page.innerText('#alight'), 'Turun')
      if (cancel) {
        await step(3)
        const moving = await status()
        assert(!moving.stop && moving.open === 0 && moving.speed > 0 && moving.role === 'passenger', label)
        await tap('#bus')
        await tap('#backToStop')
        assert((await status()).safe, 'return to stop must not land inside tanker')
        await tap('#bus')
        await tap('[data-bst="3"]')
        await tap('#visitBus')
        assert((await status()).safe, 'visit stop must not land inside tanker')
        console.log(label, '→ safe menu shortcuts OK')
        continue
      }
      await tap('#alight')
      assert.equal(await page.innerText('#alight'), 'Batal turun')
      // Shift the tanker back just enough to open one door without
      // resetting the bus. A pending request should complete automatically.
      const clear = await page.evaluate(() => {
        const { foot, waitingPoints, bus } = journey
        const p = foot.parked
        p.x += Math.sin(p.angle) * 4
        p.z += Math.cos(p.angle) * 4
        return waitingPoints(bus.current).map(([x, z]) => foot.free(x, z))
      })
      assert.deepEqual(clear, [true, false])
      await step(0.1)
      const released = await status()
      assert(released.safe && released.distances[door] < 1.5, label)
      console.log(label, '→ held, cancelled, retried and released OK')
    }
  }
}
