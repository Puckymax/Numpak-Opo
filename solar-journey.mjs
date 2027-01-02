import assert from 'node:assert/strict'
import { solarDate, soloTime, sunAt } from './src/solar.mjs'

// Reproduce one equinox regardless of the machine's date or time zone.
export async function solarJourney(p, shots, quick) {
  const date = solarDate(soloTime(Date.parse('2027-03-21T12:00:00+07:00')).day)
  const set = async (minute, rate = 0) =>
    p.evaluate(
      ([m, r, d]) => {
        const { climate, sun } = journey
        climate.daylight.set(m, r, d)
        journey.step(0)
        return {
          y: climate.direction.y / 96,
          light: sun.intensity,
          ambient: journey.scene.environmentIntensity,
        }
      },
      [minute, rate, date.day],
    )
  const before = await p.evaluate(() => journey.state)
  const cases = quick
    ? [
        ['siang', 720],
        ['malam', 1260],
      ]
    : [
        ['fajar', date.dawn - 12],
        ['terbit', date.dawn + 13],
        ['pagi', date.dawn + 48],
        ['siang', 720],
        ['sore', date.dusk - 48],
        ['terbenam', date.dusk - 13],
        ['senja', date.dusk + 12],
        ['malam', 1260],
      ]
  const shot = async (name) => {
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94 })
  }
  for (const [name, minute] of cases) {
    const v = await set(minute)
    assert(Math.abs(v.y - sunAt(date, minute).y) < 1e-6)
    if (name === 'malam') assert.equal(v.light, 0)
    if (name === 'siang') assert(v.light >= 3)
    const stats = await p.evaluate(() => journey.render())
    console.log(name, v, stats)
    await shot(name)
    if (name === 'terbenam' || name === 'terbit') {
      await p.evaluate(() => {
        const { cam, world, climate } = journey
        const [x, z] = world.mainAt(148, -2.05)
        cam.position.set(x, 15, z)
        cam.lookAt(cam.position.clone().add(climate.direction))
        journey.render()
      })
      await shot(name + '-langit')
    }
  }
  assert.deepEqual(await p.evaluate(() => journey.state), before)
  const accelerated = await p.evaluate(() => {
    const c = journey.climate.daylight
    c.set(1439, 120)
    const d = c.date.day,
      start = journey.state.clock
    journey.step(1)
    return [c.date.day - d, c.minute, journey.state.clock - start]
  })
  for (const v of accelerated) assert(Math.abs(v - 1) < 0.00001)
  if (quick) {
    if (process.env.QUALITY) {
      const level = await p.evaluate(() => journey.gpu[3])
      assert.equal(['low', 'medium', 'high', 'ultra'][level], process.env.QUALITY)
    }
    const metrics = await p.evaluate(() => {
      const lamps = journey.scene.getObjectByName('Lampu kendaraan NPC')
      const frames = []
      for (const hour of [12,21]) {
        journey.climate.daylight.set(hour * 60,0)
        const frame = journey.workload(null)
        const { calls, triangles, width, height, shadow } = frame
        frames.push({ hour, calls, triangles, width, height, shadow, lamps: lamps.geometry.instanceCount })
      }
      return frames
    })
    console.log('Grafis',process.env.QUALITY,JSON.stringify(metrics))
    assert(metrics.every(frame=>frame.calls>100 && frame.triangles>0))
    assert(metrics[1].lamps > metrics[0].lamps, 'Lampu NPC tidak bertambah pada malam hari')
  }
  if (!quick) {
    await p.keyboard.press('3')
    await set(1260)
    await p.evaluate(() => journey.render())
    await shot('malam-hujan')
    assert.equal(await p.evaluate(() => journey.climate.moisture), 1)
  }
}

export async function solarControls(p,resize,step,tap,shot) {
  const press=async selector=>{
    // The controls must be usable without scrolling, even after a rotation.
    const reachable = await p.locator(selector).evaluate(el => {
      const rect = el.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      return !el.disabled && el.contains(hit)
    })
    assert(reachable, selector + ' terhalang pada lebar ' + p.viewportSize().width)
    await tap(selector)
  }
  const hour=()=>p.innerText('#solarTime time')
  await p.addStyleTag({content:'*{transition:none!important}'})
  await step()
  assert.equal(await hour(),'08:00')
  await p.keyboard.press('5')
  assert.equal(await p.innerText('#flowLabel'), 'Jam sibuk')
  await press('[data-hour="2"]')
  await press('[data-rate="120"]')
  await shot('panel-pc')
  await press('#close')
  await step()
  assert.equal(await hour(),'08:00')
  for(const [w,h,i] of [[393,793,0],[793,393,1],[320,568,2],[568,320,3]]){
    await resize(w,h)
    await step()
    const view = await p.evaluate(() => {
      const canvas = document.querySelector('#game')
      return [innerWidth, innerHeight, canvas.clientWidth, canvas.clientHeight, canvas.width, canvas.height]
    })
    console.log('Layar, kanvas CSS dan WebGL', view)
    assert.deepEqual(view.slice(0,4), [w,h,w,h])
    // At DPR 1 all four viewports fit within even the Low pixel budget.
    if (Number(process.env.TEST_DPR || 1) === 1) assert.deepEqual(view.slice(4), [w,h])
    await press('#solarTime')
    await press('[data-hour="'+i+'"]')
    await press('[data-rate="0"]')
    if (i === 1 || i === 3) assert.equal(await p.innerText('#flowLabel'), i === 1 ? 'Sedang' : 'Sepi')
    const target=await p.innerText('#solarHour')
    assert(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight))
    await shot('panel-'+w)
    await press('#solarApply')
    await step()
    assert.equal(await hour(),target)
    const covered = await p.evaluate(() => {
      const message = document.querySelector('#notice').getBoundingClientRect()
      return ['#solarTime', '#work', '#interact', '#left', '#cluster'].filter(selector => {
        const box = document.querySelector(selector).getBoundingClientRect()
        return message.left < box.right && message.right > box.left &&
          message.top < box.bottom && message.bottom > box.top
      })
    })
    assert.deepEqual(covered, [], 'Pesan menutupi ' + covered.join(', ') + ' pada lebar ' + w)
    await shot('jalan-'+w)
  }
  await press('#solarTime')
  await press('#solarNow')
  assert.equal(await p.getAttribute('[data-rate="1"]','aria-pressed'),'true')
  await p.locator('#solarRange').fill('1439')
  assert.equal(await p.innerText('#flowLabel'), 'Sepi')
  await press('[data-rate="120"]')
  await press('#solarApply')
  for(let k=0;k<5;k++)await step()
  assert.notEqual(await hour(),'23:59')
  await press('#solarTime')
  await p.locator('#solarRange').fill('1146')
  await press('[data-rate="0"]')
  await press('#solarApply')
  await step()
  assert.equal(await hour(),'19:06')
  await p.reload()
  await p.waitForFunction(()=>document.querySelector('#load')?.hidden,undefined,{polling:300})
  assert.equal(await hour(),'19:06')
  await press('#solarTime')
  assert.equal(await p.getAttribute('[data-rate="0"]','aria-pressed'),'true')
  // Compare the same frozen hour through the shipping UI, without journey hooks.
  await press('#close')
  await resize(1024, 610)
  await step()
  await shot('malam-offline')
  await p.keyboard.press('3')
  await step()
  assert.match(await p.getAttribute('#weather', 'aria-label'), /Hujan/)
  assert.equal(await hour(), '19:06')
  await shot('hujan-offline')
  await press('#weather')
  await step()
  assert.match(await p.getAttribute('#weather', 'aria-label'), /Cerah/)
  assert.equal(await hour(), '19:06')
  console.log('Jam, tombol 5, sentuh, rotasi, laju, tengah malam, pemulihan dan hujan malam lulus')
}

// Keep the same camera poses for visual regression after lighting changes.
// Only the test camera moves. Do not teleport the player or advance the simulation.
export async function cityViews(p, shots) {
  const date = solarDate(soloTime(Date.parse('2027-03-21T12:00:00+07:00')).day)
  const saved = await p.evaluate(() => [journey.state, journey.trips.account.data])
  const capture = async (name, minute, area, from, to) => {
    const stats = await p.evaluate(([minute, day, area, from, to]) => {
      const { climate, cam, world } = journey
      climate.daylight.set(minute, 0, day)
      journey.step(0)
      if (area) {
        const at = area === 'main' ? world.mainAt : journey[area]
        const point = ([east, south, height]) => {
          const [x, z] = at(east, south)
          return [x, height, z]
        }
        cam.position.set(...point(from))
        cam.lookAt(...point(to))
        world.show(cam.position.x, cam.position.z)
      }
      return journey.render()
    }, [minute, date.day, area, from, to])
    console.log(name, stats)
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
  const lights = () => p.evaluate(() => {
    const batch = journey.scene.getObjectByName('Lampu Kota Solo')
    const { x: street, y: shop, z: home } = batch.material.uniforms.levels.value
    return { visible: batch.visible, street, shop, home, count: batch.geometry.instanceCount }
  })
  await capture('siang', 720)
  const day = await lights()
  assert(!day.visible && day.count > 0 && !day.street && !day.shop && !day.home)
  await capture('senja', date.dusk + 8)
  const dusk = await lights()
  assert(dusk.visible && dusk.street > 0 && dusk.street < 1)
  await capture('malam', 1260)
  const night = await lights()
  assert(night.visible && night.street === 1 && night.home === 1 && night.shop === 1)
  await capture('dini-hari', 60)
  const late = await lights()
  assert(late.street === night.street && late.shop < night.shop && late.home < night.home)
  console.log('Lampu', { day, dusk, night, late })
  await p.addStyleTag({content:'body > :not(#game){visibility:hidden!important}'})
  await capture('slamet-riyadi', 1200, 'main', [171, -3, 2.1], [239, 0, 3.4])
  await capture('etalase', 1200, 'main', [166, -16, 1.67], [181, -24, 2.15])
  await capture('ngarsopuro', 1200, 'main', [136, -3.5, 2.35], [161, 12, 3])
  await capture('pasar-pon', 1200, 'main', [247, -4, 2.2], [278, -13, 3])
  await capture('keraton', 1200, 'palacePoint', [91, 13, 3], [73, 41, 5.6])
  await capture('balapan', 1200, 'balapanPoint', [18, 21, 2.6], [0, 2, 3.9])
  await capture('pasar-gede', 1200, 'pasarPoint', [2, -11, 2.7], [0, -40, 8])
  await p.keyboard.press('3')
  await capture('hujan-ngarsopuro', 1200, 'main', [120, -3.8, 1.45], [163, 3, 2.8])
  await capture('hujan', 1200, 'main', [171, -3, 1.5], [239, 0, 3.4])
  assert.equal(await p.evaluate(() => journey.climate.moisture), 1)
  assert.deepEqual(await p.evaluate(() => [journey.state, journey.trips.account.data]), saved)
}
