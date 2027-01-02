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
    const metrics = await p.evaluate(() => {
      const frames = []
      for (const hour of [12,21]) {
        journey.climate.daylight.set(hour * 60,0)
        const frame = journey.workload(null)
        frames.push({hour,calls:frame.calls,triangles:frame.triangles,width:frame.width,height:frame.height,shadow:frame.shadow})
      }
      return frames
    })
    console.log('Grafis',process.env.QUALITY,JSON.stringify(metrics))
    assert(metrics.every(frame=>frame.calls>100 && frame.triangles>0))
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
    await p.locator(selector).scrollIntoViewIfNeeded({timeout:15000})
    await tap(selector)
  }
  const hour=()=>p.innerText('#solarTime time')
  await p.addStyleTag({content:'*{transition:none!important}'})
  await step()
  assert.equal(await hour(),'08:00')
  await p.keyboard.press('5')
  await press('[data-hour="2"]')
  await press('[data-rate="120"]')
  await shot('panel-pc')
  await press('#close')
  await step()
  assert.equal(await hour(),'08:00')
  for(const [w,h,i] of [[393,793,0],[793,393,1],[320,568,2],[568,320,3]]){
    await resize(w,h)
    await step()
    await press('#solarTime')
    await press('[data-hour="'+i+'"]')
    await press('[data-rate="0"]')
    const target=await p.innerText('#solarHour')
    assert(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight))
    await shot('panel-'+w)
    await press('#solarApply')
    await step()
    assert.equal(await hour(),target)
    await shot('jalan-'+w)
  }
  await press('#solarTime')
  await press('#solarNow')
  assert.equal(await p.getAttribute('[data-rate="1"]','aria-pressed'),'true')
  await p.locator('#solarRange').fill('1439')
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
  console.log('Jam, tombol 5, sentuh, rotasi, laju, tengah malam dan pemulihan lulus')
}
