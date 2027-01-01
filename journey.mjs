// Exercise the actual simulation with a deterministic clock. Only tests inject
// this controller, so the production build exposes no teleport or debug API.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const screenshots = process.env.SHOTS
if (screenshots) mkdirSync(screenshots, { recursive: true })
const control = `
  window.journey={
    world,foot,line,train,bus,
    get state(){return {x,z,velocity,clock,angle,action:foot.action(x,z).type,station:line.current?.name,role:line.role,walking:foot.active,cab:!!foot.taxi,deck:foot.platform(x,z).sample(x,z).deck}},
    step(t=0){
      while(t>1e-8){const dt=Math.min(.016,t);tick(dt);t-=dt}
      view(0);hud(performance.now()+clock*1000)
      return this.state
    },
    render(){
      renderer.render(scene,cam)
      const {calls,triangles}=renderer.info.render
      return {calls,triangles,geometries:renderer.info.memory.geometries}
    },
    walk([u,v],run=true){
      let stuck=0
      for(let i=0;i<100;i++){
        const d=Math.hypot(u-x,v-z)
        if(d<.07)break
        heading=Math.atan2(x-u,z-v);az=0
        keys={w:1,shift:run}
        this.step(Math.min(.12,d/(run?4.85:1.85)))
        if(Math.hypot(u-x,v-z)>=d-.001 && ++stuck>15)break
      }
      keys={}
      if(Math.hypot(u-x,v-z)>.2)throw Error('blocked '+JSON.stringify({u,v,x,z,time:clock,traffic:traffic.filter(c=>Math.abs(c.X-x)<8).map(c=>[c.X,c.offset])}))
      return this.state
    }
  }
  window.journey.step(.016)
  $('#load').hidden=true
`
const source = readFileSync('src/main.js', 'utf8').replace('  animate(performance.now())', control)
const bundle = await build({
  stdin: { contents: source, resolveDir: process.cwd() + '/src' },
  bundle: true,
  write: false,
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const p = await browser.newPage({
    viewport: process.env.METRICS ? { width: 390, height: 780 } : { width: 1184, height: 708 },
    hasTouch: true,
  })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(String(e))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 160))
      console.error(errors.at(-1))
    }
  })
  p.setDefaultTimeout(240000)
  await p.addInitScript(() => {
    let seed = 321
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await p.route('**/game.js', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: bundle.outputFiles[0].text }),
  )
  await p.goto('http://localhost:3000/')
  await p.waitForFunction(
    () => !!window.journey?.step || document.querySelector('#load p')?.textContent.includes('Gagal'),
    undefined,
    { polling: 200 },
  )
  if (process.env.METRICS) {
    // Warm the shadow map once, then count the next draw without advancing time.
    const sample = async (name) =>
      console.log(
        name,
        await p.evaluate(() => {
          journey.step(0.1)
          journey.render()
          return journey.render()
        }),
      )
    await sample('Ngarsopuro')
    await p.keyboard.press('m')
    await p.evaluate(() => document.querySelector('.row button:nth-child(8)').click())
    await sample('Crossing')
    assert.deepEqual(errors, [])
  } else {
    const step = (t) => p.evaluate((t) => journey.step(t), t)
    const shot = async (name) => {
      console.log(name, await p.evaluate(() => document.querySelector('#interact span').textContent))
      if (!screenshots) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 92 })
    }
    const key = (k) => p.keyboard.press(k)
    const walk = (x, s, run = true) =>
      p.evaluate(([x, s, run]) => journey.walk(journey.world.mainAt(x, s), run), [x, s, run])
    if (!process.env.BUS_ONLY) {
      const start = await step(0)
      await key('v')
      await key('x')
      assert((await step(0.7)).walking)
      await walk(150, -0.33, false)
      await walk(152.4, -0.33)
      await shot('walking')
      assert.equal((await walk(153.2, -5.5)).action, 'cab')
      await key('x')
      assert((await step(4)).cab)
      await shot('taxi')
      for (let i = 0; i < 16 && (await step(0)).cab; i++) await step(5)
      assert((await step(0.8)).walking)
      await walk(266, -8.46)
      await walk(266, 1)
      await walk(277, 1)
      await p.evaluate(() => journey.walk(journey.train.platforms[3].at(-3.6, 2.72)))
      await p.evaluate(() => journey.walk(journey.train.platforms[3].at(-1.9, 2.72), false))
      assert.match(await p.innerText('#footTitle'), /Tangga/)
      await p.evaluate(() => journey.walk(journey.train.platforms[3].at(2.52, 2.72), false))
      assert((await step(0)).deck)
      if ((await step(0)).action === 'wait') await key('x')
      for (let i = 0; i < 100 && (await step(0)).action !== 'train'; i++) await step(0.5)
      assert.equal((await step(0)).action, 'train')
      await shot('platform')
      await key('x')
      assert.equal((await step(0.2)).role, 'passenger')
      await step(14)
      await key('e')
      for (let i = 0; i < 30 && !(await step(0)).walking; i++) await step(3)
      const arrival = await step(0.1)
      assert(arrival.walking && arrival.deck)
      assert.equal(arrival.station, 'Gladag')
      await p.evaluate(() => journey.walk(journey.train.platforms[4].at(4, 2.72), false))
      await shot('arrival')
      await key('r')
      await step(0.1)
      await key('x')
      const back = await step(0.7)
      assert(!back.walking && Math.hypot(back.x - start.x, back.z - start.z) < 0.01)
    }
    await key('y')
    const click = (selector) => p.evaluate((s) => document.querySelector(s).click(), selector)
    await click('[data-bst="2"]')
    await click('#visitBus')
    await step(0.1)
    assert.equal((await step(0)).action, 'waitBus')
    await key('x')
    assert.equal((await step(1.3)).action, 'rideBus')
    await key('x')
    await step(0.1)
    assert.match(await p.innerText('#duty'), /BST 01.*PENUMPANG/)
    await shot('bus-interior')
    await key('h')
    await step(0.2)
    await shot('bus-driver')
    assert.match(await p.innerText('#duty'), /PENGEMUDI/)
    await p.keyboard.down('w')
    await step(12)
    await p.keyboard.up('w')
    assert((await step(0)).velocity > 0)
    await key('h')
    await key('c')
    await step(3.8)
    await shot('bus-exterior')
    await key('e')
    for (let i = 0; i < 24 && !(await step(0)).walking; i++) await step(4)
    assert((await step(0)).walking)
    assert.equal(await p.evaluate(() => journey.bus.current?.name), 'Pasar Pon')
    console.log('BST OK')
    assert.deepEqual(errors, [])
    console.log('journey OK')
  }
} finally {
  await browser.close()
}
