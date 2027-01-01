import assert from 'node:assert/strict'

// Stage parking and traffic only. Drive the passenger controls with touch
// events while the production simulation runs between consecutive stops.
export async function blockedDoors(page, screenshots, all = false) {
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
  const stops = await page.evaluate(() => journey.busStops)
  const status = (destination) =>
    page.evaluate((destination) => {
      const { foot, bus, busStops, state, waitingPoints } = journey
      const points = waitingPoints(busStops[destination])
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
    }, destination)
  for (const [width, height] of [
    [390, 780],
    [780, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => Math.abs(journey.cam.aspect - innerWidth / innerHeight) < 0.001)
    // The line starts at Sriwedari. Test access from the kerb here, as
    // there is no preceding stop from which to request an arrival.
    if (all) {
      for (const [blocked, angle] of [
        [0, 18],
        [1, -18],
        [2, 8],
        [0, 34],
      ]) {
        const label = 'Sriwedari ' + width + ' • ' + angle
        const laneBlocked = angle === 34
        const entry = await page.evaluate(
          ([blocked, degrees, heavy]) => {
            const { bus, busStops, stopCenter, waitingPoints, foot } = journey
            bus.wait(busStops[1])
            journey.parkAtDoor(0, blocked, degrees, heavy)
            const [x, z, a, b] = waitingPoints(busStops[0])[blocked === 0 ? 1 : 0]
            const d = blocked === 2 ? 5 : Math.abs(degrees) === 34 ? -0.85 : 0
            journey.toFoot(x + a * d, z + b * d, Math.atan2(-a, -b))
            formQueue(stopCenter(busStops[0]))
            const state = journey.step(0.1)
            return { action: state.action, safe: foot.free(state.x, state.z) }
          },
          [blocked, width === 390 ? angle : -angle, width === 390 ? 7 : 6],
        )
        assert(entry.safe, label)
        if (laneBlocked) {
          assert(await page.locator('#interact').isDisabled(), label + ' ' + entry.action)
          assert.match(await page.innerText('#interact'), /Pindahkan kendaraan/)
          await tap('#bus')
          await tap('[data-bst="0"]')
          await tap('#rideBus')
          assert.equal((await status(0)).role, null)
          assert.match(await page.innerText('#notice'), /Halte terhalang/)
        } else if (blocked === 2) {
          await tap('#bus')
          await tap('[data-bst="0"]')
          await tap('#visitBus')
          assert((await status(0)).safe, label)
          await tap('[data-mode="bus"]')
          assert.doesNotMatch(await page.innerText('#bearing span'), /Sriwedari/)
          assert.notEqual((await status(0)).action, 'waitBus')
        } else {
          assert.equal(entry.action, 'waitBus', label)
          await tap('#interact')
          assert.equal((await step(1.2)).action, 'rideBus', label)
          assert.match(await page.innerText('#interact'), blocked ? /depan/ : /tengah/)
          if (blocked === 0) await photo('sri-naik-' + width)
          await tap('#interact')
          assert.equal((await status(0)).role, 'passenger')
          await tap('#alight')
          const landed = await status(0)
          assert(landed.safe && landed.distances[1 - blocked] < 1.5, label)
        }
        console.log(label, 'OK')
      }
    }
    for (const destination of all ? [4, 1, 2, 3] : [3]) {
      const stop = stops[destination]
      const terminal = destination === stops.length - 1
      const prefix = all ? stop.key + '-' : ''
      for (const [blocked, cancel] of [
        [2, false],
        [0, false],
        [1, false],
        [2, true],
      ]) {
        const door = blocked === 2 ? Number(cancel) : blocked
        const label =
          stop.name + ' ' + width + ' • ' + (cancel ? 'batal' : ['depan', 'tengah', 'keduanya'][blocked])
        const setup = await page.evaluate(
          ([door, blocked, destination, degrees, heavy]) => {
            const { busStops, waitingPoints, foot, stopCenter } = journey
            journey.parkAtDoor(destination, blocked, degrees, heavy)
            const [u, v, a, b] = waitingPoints(busStops[destination - 1])[door]
            journey.toFoot(u, v, Math.atan2(-a, -b))
            formQueue(stopCenter(busStops[destination - 1]))
            journey.step(0.1)
            return [
              journey.state.action,
              ...waitingPoints(busStops[destination]).map(([x, z]) => foot.free(x, z)),
            ]
          },
          [
            door,
            blocked,
            destination,
            all ? (width === 390 ? 1 : -1) * (door ? -1 : 1) * (blocked === 2 ? 8 : 18) : 0,
            all && width === 780 ? 6 : 7,
          ],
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
        await page.evaluate((destination) => {
          const { bus, busStops, stopCenter } = journey
          for (let i = 0; i < 110 && stopCenter(busStops[destination]) - bus.car.X > 18; i++) journey.step(1)
          formQueue(bus.car.X)
          for (let i = 0; i < 30 && !bus.ready; i++) journey.step(0.5)
        }, destination)
        const result = await status(destination)
        assert.equal(result.stop, stop.name)
        if (blocked !== 2) {
          assert(result.safe && result.distances[1 - door] < 1.5, label)
          if (terminal) {
            assert.equal(result.action, 'terminalBus', label)
            await photo(prefix + 'turun-' + (door ? 'depan' : 'tengah') + '-' + width)
            await tap('#interact')
            assert(await page.locator('[data-bst="4"]').isDisabled())
            await tap('#close')
            await moveOnFoot(door ? 'w' : 's')
            console.log(label, '→ terminal menu and walking OK')
            continue
          }
          assert.equal(result.action, 'rideBus', label)
          await tap('[data-mode="bus"]')
          assert.equal(await page.innerText('#bearing span'), 'Halte ' + stop.name + ' · Tiba')
          assert.match(await page.innerText('#interact'), door ? /depan/ : /tengah/)
          if (!all) await photo('turun-' + (door ? 'depan' : 'tengah') + '-' + width)
          await tap('#interact')
          assert.equal((await status(destination)).role, 'passenger')
          await tap('#alight')
          assert((await status(destination)).safe)
          await moveOnFoot(door ? 'w' : 's')
          console.log(label, '→ door', 1 - door, 'reboard and walk OK')
          continue
        }
        assert.equal(result.role, 'passenger')
        assert.equal(result.button, 'Batal turun')
        await step(12)
        const held = await status(destination)
        assert.equal(held.open, 1)
        assert.equal(held.speed, 0)
        assert.equal(held.stop, stop.name)
        assert.match(held.info, /terhalang/i)
        const hud = await page.locator('#journey').boundingBox()
        assert(hud.x >= 0 && hud.x + hud.width <= width && hud.y >= 0 && hud.y + hud.height < height, label)
        if (!cancel) {
          await tap('#railCamera')
          assert.match(await page.innerText('#railCamera'), /Luar/)
          if (all) {
            const sweep = await page.evaluate(() => journey.sweepBus())
            console.log(label, sweep)
            assert.equal(sweep.blocked, 0, 'camera through parked truck')
            assert.equal(sweep.inside, 0, 'camera inside BST')
            assert(sweep.roof > 3 && sweep.lifted > 0)
            if (terminal || width === 780) await photo(prefix + 'kamera-' + width)
          }
          const before = await page.evaluate(() => journey.cam.position.toArray())
          const x = width / 2,
            y = height / 2
          await touch('touchStart', { x, y })
          for (const dx of [20, 40, 60, 80, 100]) await touch('touchMove', { x: x + dx, y })
          await touch('touchEnd')
          await step(0.1)
          const after = await page.evaluate(() => journey.cam.position.toArray())
          assert(Math.hypot(after[0] - before[0], after[2] - before[2]) > 1, 'swipe camera')
          if (!all || terminal) await photo(prefix + 'tertahan-' + width)
        }
        await tap('#alight')
        assert.equal(await page.innerText('#alight'), 'Turun')
        if (cancel) {
          await step(3)
          const moving = await status(destination)
          if (terminal) {
            assert(
              moving.stop === stop.name &&
                moving.open === 1 &&
                moving.speed === 0 &&
                moving.role === 'passenger',
              label,
            )
            assert.equal(moving.info, 'Halte akhir')
          } else
            assert(
              !moving.stop && moving.open === 0 && moving.speed > 0 && moving.role === 'passenger',
              label,
            )
          await tap('#bus')
          await tap('#backToStop')
          assert((await status(destination)).safe, 'return to stop must not land inside parked truck')
          if (terminal) {
            console.log(label, '→ stayed at terminal and returned safely OK')
            continue
          }
          await tap('#bus')
          await tap('[data-bst="' + destination + '"]')
          await tap('#visitBus')
          assert((await status(destination)).safe, 'visit stop must not land inside parked truck')
          console.log(label, '→ safe menu shortcuts OK')
          continue
        }
        await tap('#alight')
        assert.equal(await page.innerText('#alight'), 'Batal turun')
        // Shift the truck back just enough to open one door without
        // resetting the bus. A pending request should complete automatically.
        const clear = await page.evaluate(() => {
          const { foot, waitingPoints, bus } = journey
          const p = foot.parked
          const [, , a, b] = waitingPoints(bus.current)[0]
          p.x -= a * 4
          p.z -= b * 4
          return waitingPoints(bus.current).map(([x, z]) => foot.free(x, z))
        })
        assert.deepEqual(clear, [true, false])
        await step(0.1)
        const released = await status(destination)
        assert(released.safe && released.distances[door] < 1.5, label)
        console.log(label, '→ held, cancelled, retried and released OK')
      }
    }
  }
}
