import assert from 'node:assert/strict'

// Production time steps and traffic. Only the camera and visual clock are
// controlled here. No test traffic or forced light changes.
export async function junctionJourney(page, shots) {
  await page.addStyleTag({ content: 'body > :not(#game) { visibility:hidden!important }' })
  const initial = await page.evaluate(() => {
    const { world, traffic, climate } = journey
    const c = world.lights.crossings.find((c) => c.branch)
    const side = c.branch
    const first = traffic.find((t) => t.branch)
    const obstructions = []
    for (let d = -112; d <= side.path.end; d += 0.5) {
      const [x, z] = side.path.at(d)
      if (world.blocked(x, z, 1) || world.furniture.blocked(x, z, 1)) obstructions.push(d)
    }
    climate.daylight.set(940, 0)
    window.sample = { c, side, first }
    window.advance = (until, max) => {
      for (let k = 0; k < max * 62.5; k++) {
        journey.tick(0.016)
        if (until()) {
          journey.step()
          return
        }
      }
      throw Error('Tidak tercapai ' + [side.phase, c.light, first.X, first.branch?.d, first.lamps.side])
    }
    return { obstructions, vehicles: traffic.length }
  })
  console.log('Jalur', initial)
  const photo = async (name, eye, focus) => {
    const state = await page.evaluate(
      ([eye, focus]) => {
        const { world, cam } = journey
        const { c, side, first } = sample
        const at = ([d, s, y]) => {
          const [x, z] = side.at(d, s)
          return [x, y, z]
        }
        cam.position.set(...at(eye))
        cam.lookAt(...at(focus))
        world.show(cam.position.x, cam.position.z)
        return {
          main: c.light,
          side: side.light,
          d: first.branch?.d,
          brake: first.lamps.brake,
          blink: first.lamps.flash,
          ...journey.render(),
        }
      },
      [eye, focus],
    )
    console.log(name, state)
    if (shots) await page.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
    return state
  }
  await page.evaluate(() =>
    advance(() => sample.first.lamps.speed < 0.01 && sample.first.lamps.flash === -1, 8),
  )
  const stop = await photo('antrean', [-32, 0.33, 3.8], [-8, -2.4, 2.2])
  assert(stop.brake && stop.side === 2)
  await photo('simpang', [11, -11, 12], [-10, 1, 1])
  await page.evaluate(() =>
    advance(() => sample.first.branch?.d > 8.4 && sample.first.lamps.flash === -1, 60),
  )
  const turn = await photo('belok', [-2, -14, 1.85], [-8, -3.2, 1.5])
  assert(turn.main === 2 && turn.side === 0 && !turn.brake)
  await photo('tikungan', [-19, 2.4, 4.9], [-5, -4, 1])
  await page.evaluate(() => {
    journey.climate.daylight.set(1160, 0)
    journey.climate.choose(2)
    journey.step()
  })
  await photo('hujan', [-2, -14, 1.35], [-8, -3.2, 1.5])
  await page.evaluate(() => advance(() => !sample.first.branch, 8))
  assert.equal(await page.evaluate(() => sample.first.offset), -5.35)
  await page.evaluate(() =>
    advance(() => sample.side.walkers.some((w) => w.walking && Math.abs(w.s) < 1.4), 35),
  )
  const walk = await photo('penyeberang', [-20, 1.5, 1.84], [-8.4, -0.5, 1.65])
  assert.equal(walk.side, 2)
  // Run a second departure from Ngarsopuro via the real waiting service.
  await page.evaluate(() => {
    journey.line.waitAt(journey.network.stations[3], 'city')
    advance(() => sample.c.trainWaiting && journey.line.speed > 0, 60)
  })
  await photo('batara', [-16, 0, 3.5], [8, 4, 2])
  const stats = await page.evaluate(() => {
    const { c, side } = sample
    const { traffic, bus, tick } = journey
    let merged = 0,
      through = 0,
      trains = 0,
      walked = 0,
      minGap = Infinity
    const start = performance.now()
    for (let i = 0; i < 15000; i++) {
      const n = traffic.filter((t) => t.branch && !t.right).length
      const ahead = traffic.filter((t) => !t.branch && !t.returnIn && t.X <= 224 && t.spd > 0)
      tick(0.016)
      through += ahead.filter((t) => !t.branch && t.X > 224).length
      const cars = traffic.filter((t) => t.branch && !t.right)
      if (cars.length < n) merged++
      if (c.trainWaiting) {
        if (c.inProgress) throw Error('Konflik penyeberang dengan Batara')
        trains++
      }
      if (side.walkers.some((w) => w.walking)) walked++
      if (side.light === 0 && (c.light !== 2 || c.inProgress)) throw Error('Konflik fase')
      for (const t of cars) {
        if (t.branch.entered && (c.light !== 2 || side.walkers.some((w) => w.walking)))
          throw Error('Konflik di belokan')
        for (const u of cars)
          if (t !== u) minGap = Math.min(minGap, Math.abs(t.branch.d - u.branch.d) - t.half - u.half)
      }
    }
    return { merged, through, minGap, trains, walked, bus: bus.car.X, ms: performance.now() - start }
  })
  console.log('240 detik', stats)
  assert(
    stats.merged >= 3 && stats.through >= 3 && stats.minGap >= 1.39 && stats.walked > 0 && stats.trains > 0,
  )
  assert.deepEqual(initial.obstructions, [])
}
