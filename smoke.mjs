import { freightPay, hauls } from './src/freight.mjs'
import { wallet, garageKey, walletKey } from './src/economy.mjs'
import { forecastTouch } from './forecast-journey.mjs'
import { solarControls } from './solar-journey.mjs'
import { dealerJourney } from './dealer-journey.mjs'
import { dailyTouch } from './daily-journey.mjs'
import { wonogiriStops } from './src/wonogiri-layout.mjs'
import { southStops } from './src/sukoharjo-layout.mjs'
import { kartasuraStops } from './src/kartasura-layout.mjs'
// Test each input on a controlled animation frame so software WebGL can run in CI.
import { overview, palaceStops } from './src/map.mjs'
const mapX = x => .5 + (x - overview.x) / overview.width
const mapY = z => .5 + (z - overview.z) / overview.height
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
const out = process.env.SHOTS || 'screenshots'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
const errors = []
async function run() {
  const p = await browser.newPage({
    hasTouch: (!process.env.DEALER_ONLY || !!process.env.DEALER_TOUCH) && !process.env.AVENUE && !process.env.PURWOSARI_ONLY && !process.env.SOLO_KOTA_ONLY,
    deviceScaleFactor: Number(process.env.TEST_DPR || 1),
    viewport:
      process.env.DEALER_TOUCH || process.env.DAILY_ONLY || process.env.FREIGHT_ONLY || process.env.OPERATOR_ONLY || process.env.FIRE_ONLY || process.env.COURIER_ONLY || process.env.OJEK_ONLY || process.env.DUTY_ONLY || process.env.SHIFT_ONLY || process.env.BUS_ONLY || process.env.GRAPHICS_ONLY || process.env.PERF_ONLY || process.env.RADAR_ONLY
        ? { width: 390, height: 780 }
        : { width: 1360, height: 790 },
  })
  p.setDefaultTimeout(240000)
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 256))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().slice(0, 160))
  })
  p.on('requestfailed', (r) => errors.push('Network: ' + r.url().slice(0, 160)))
  p.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  const controlledFrames = () => {
    window.requestAnimationFrame = (fn) => {
      window.nextFrame = fn
      return 1
    }
  }
  if (process.env.OFFLINE && (process.env.FUEL_ONLY || process.env.WARUNG_ONLY || process.env.MARKET_ONLY)) {
    // Migrate a v4 wallet in the standalone build with networking disabled.
    const account = wallet([], { getItem: () => null, setItem() {} })
    account.credit(freightPay(hauls[0], 100, 0))
    await p.addInitScript(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [garageKey, account.data])
  }
  if (process.env.OFFLINE && process.env.FUEL_ONLY && process.env.LOCAL_FILE) {
    await p.context().setOffline(true)
    await p.addInitScript(controlledFrames)
    await p.goto(new URL('./dist/Numpak-Opo.html', import.meta.url).href)
  } else if (process.env.OFFLINE && (process.env.FUEL_ONLY || process.env.MARKET_ONLY || process.env.WARUNG_ONLY || process.env.AMBIENCE_ONLY || process.env.SOLAR_ONLY || process.env.FORECAST_ONLY || process.env.DEALER_ONLY || process.env.TRAIL_ONLY || process.env.DAILY_ONLY || process.env.FREIGHT_ONLY || process.env.OPERATOR_ONLY || process.env.FIRE_ONLY || process.env.COURIER_ONLY || process.env.OJEK_ONLY || process.env.GRAPHICS_ONLY || process.env.JOBS_ONLY || process.env.SHIFT_ONLY || process.env.DUTY_ONLY)) {
    // The quality picker navigates to the same standalone file with a query.
    // setContent would reload about:blank and lose the game.
    await p.context().setOffline(true)
    await p.addInitScript(controlledFrames)
    const url = 'http://localhost:3000/Numpak-Opo.html'
    await p.route(url + '*', (route) =>
      route.fulfill({ path: 'dist/Numpak-Opo.html', contentType: 'text/html' }),
    )
    await p.goto(url)
  } else if (process.env.OFFLINE) {
    await p.context().setOffline(true)
    await p.evaluate(controlledFrames)
    await p.setContent(readFileSync('dist/Numpak-Opo.html', 'utf8'))
  } else {
    await p.addInitScript(controlledFrames)
    await p.goto('http://localhost:3000/')
  }
  // With animation frames controlled manually, wait until resize() has resized
  // the drawing buffer before rendering the only frame for this screenshot.
  const resize = async (width, height) => {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(
      () => {
        const game = document.querySelector('#game')
        // Both dimensions are rounded down independently at fractional DPR.
        const aspect = innerWidth / innerHeight
        return Math.abs(game.width - game.height * aspect) <= Math.max(1, aspect)
      },
      undefined,
      { polling: 50 },
    )
  }
  const step = async () =>
    p.evaluate(() => {
      window.testClock = Math.max(performance.now() + 125, (window.testClock || 0) + 120)
      window.nextFrame(window.testClock)
    })
  const shot = async (name) => {
    await p.screenshot({ path: out + '/' + name + '.jpg', quality: 94 })
    console.log(name)
  }
  const click = async (s) => p.evaluate((s) => document.querySelector(s).click(), s)
  await p.waitForFunction(
    () =>
      document.querySelector('#load').hidden ||
      document.querySelector('#load p').textContent.includes('Gagal'),
    undefined,
    { polling: 300, timeout: 600000 },
  )
  assert(await p.locator('#load').isHidden(), errors.join('\n'))
  console.log('WebGL ready')
  if (process.env.OFFLINE && process.env.FUEL_ONLY) {
    const bebek = process.env.FUEL_ONLY === 'bebek'
    if (bebek) {
      await resize(393,793)
      await step()
      await click('#garage')
      await click('[data-car="12"]')
      await step()
      assert.match(await p.innerText('#current'), /Motor Bebek/)
    }
    await click('#map')
    await click('#goSpbu')
    await step()
    async function drive(key, frames) {
      await p.keyboard.down(key)
      for (let i = 0; i < frames; i++) await step()
      await p.keyboard.up(key)
    }
    await drive('w', bebek ? 15 : 11)
    await drive('Space',7)
    assert.equal(await p.textContent('#fuel b'),'Isi BBM')
    await click('#fuel')
    await click('[data-ml="1000"]')
    await click('#fillFuel')
    for (let i = 0; i < 29; i++) {
      await step()
      if (bebek && i === 14) {
        assert(await p.locator('#current').isHidden())
        assert(await p.locator('#fuelProgress button').isVisible())
        await shot('tangki-offline')
      }
    }
    assert.match(await p.innerText('#fuelDone'),/Lunas/)
    assert(await p.locator('#current').isVisible())
    const saved = key => p.evaluate(key => JSON.parse(localStorage.getItem(key)), key)
    assert.equal((await saved(garageKey)).balance,70000)
    const data = await saved(walletKey)
    assert.equal(data.balance, bebek ? 60000 : 57000)
    assert.deepEqual(data.fuel.sold, bebek ? { ron90:1000 } : { ron92:1000 })
    const ml = data.fuel.tanks[bebek ? 12 : 0]
    const limit = bebek ? 3520 : 40000
    assert(ml > limit - 100 && ml < limit, String(ml))
    assert.deepEqual(errors,[])
    console.log('SPBU offline, cadangan v4 dan BBM v5 lulus')
    return
  }
  if (process.env.OFFLINE && process.env.MARKET_ONLY) {
    await click('#map')
    await click('#goMarket')
    const move = async (key, frames) => {
      await p.keyboard.down(key)
      for (let i = 0; i < frames; i++) await step()
      await p.keyboard.up(key)
      console.log(key, await p.innerText('#interact'))
    }
    await p.keyboard.down('Shift')
    await move('w', 25)
    await p.keyboard.up('Shift')
    assert.match(await p.innerText('#interact'), /Minuman dingin/)
    await click('#interact')
    await click('[data-more="water"]')
    await click('#keepShopping')
    await p.keyboard.down('Shift')
    await move('s', 10)
    await move('d', 2)
    assert.match(await p.innerText('#interact'), /Bayar/)
    await p.keyboard.up('Shift')
    await click('#interact')
    await click('#payGroceries')
    assert.match(await p.innerText('.mart'), /Lunas/)
    const saved = key => p.evaluate(key => JSON.parse(localStorage.getItem(key)), key)
    assert.equal((await saved(garageKey)).balance, 70000)
    assert.equal((await saved(walletKey)).balance, 67000)
    assert.deepEqual((await saved(walletKey)).groceries, { water: 1 })
    assert.deepEqual(errors, [])
    console.log('Minimarket offline, cadangan v4 dan belanja v5 lulus')
    return
  }
  if (process.env.OFFLINE && process.env.WARUNG_ONLY) {
    await click('#map')
    await click('#goWarung')
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    for (let i = 0; i < 19; i++) await step()
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    assert.match(await p.innerText('#interact'), /Pesan makanan/)
    await click('#interact')
    await click('[data-dish="3"]')
    await click('#payMeal')
    assert.match(await p.innerText('.dishes'), /Sudah dibayar/)
    const saved = key => p.evaluate(key => JSON.parse(localStorage.getItem(key)), key)
    assert.equal((await saved(garageKey)).balance, 70000)
    assert.equal((await saved(walletKey)).balance, 67000)
    assert.deepEqual((await saved(walletKey)).meals, [0,0,0,1])
    assert.deepEqual(errors, [])
    console.log('Offline file, v4 backup, run and buy tea OK')
    return
  }
  if (process.env.AVENUE) {
    // Use the same map shortcuts as a player so the sight lines are reproducible.
    await shot('solo')
    for (const [i, name] of [
      [1, 'sriwedari'],
      [5, 'radya'],
      [6, 'danar'],
      [7, 'pasar-pon'],
      [9, 'city-walk'],
      [8, 'crossing'],
    ]) {
      await p.keyboard.press('m')
      await click('.row button:nth-child(' + i + ')')
      await step()
      await shot(name)
    }
    await resize(390, 780)
    await step()
    await shot('portrait')
    assert.deepEqual(errors, [])
    return
  }
  const tap = async (selector) => {
    const { width, height } = p.viewportSize()
    const button = p.locator(selector)
    const box = await button.boundingBox()
    assert(
      box && box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height,
      selector,
    )
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  }
  if (process.env.JAWA_ONLY || process.env.AUDIT6_ONLY) {
    // Touch the real map shortcut in the shipping HTML, without journey hooks.
    const visit = async (w, h, name, destination = '#jawaGambir') => {
      await resize(w, h)
      await step()
      await tap('#map')
      await p.locator(destination).scrollIntoViewIfNeeded()
      await shot('peta-' + name)
      await tap(destination)
      await step()
      assert(await p.locator('#bigmap').isHidden())
      assert.match(await p.innerText('#road'), /Slamet Riyadi/)
      assert.equal(await p.innerText('#speed'), '0')
      await shot(name)
    }
    if (process.env.AUDIT6_ONLY) await visit(390, 780, 'danar', '#danarHadi')
    await visit(390, 780, 'potret')
    await visit(780, 390, 'lanskap')
    await tap('#interact')
    for (let i = 0; i < 10; i++) await step()
    assert(await p.locator('body.onFoot').count())
    if (process.env.AUDIT6_ONLY) {
      await visit(390, 780, 'danar-kaki', '#danarHadi')
      assert.match(await p.innerText('#road'), /Trotoar/)
    }
    await visit(780, 390, 'trotoar')
    assert(await p.locator('body.onFoot').count())
    await tap('#map')
    assert(await p.locator('#returnCar').isVisible())
    if (process.env.AUDIT6_ONLY) {
      await p.locator('#returnCar').scrollIntoViewIfNeeded()
      await tap('#returnCar')
      await step()
      await tap('#interact')
      for (let i = 0; i < 10; i++) await step()
      assert.equal(await p.locator('body.onFoot').count(), 0)
      await shot('kembali')
    }
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.TRAIL_ONLY === 'panel') {
    await click('#garage')
    await click('[data-car="13"]')
    await step()
    await tap('#cam')
    for (const [w,h] of [[390,780],[320,568],[780,390]]) {
      await resize(w,h)
      await step()
      assert.equal(await p.innerText('#gear'),'N')
      await shot('panel-'+w)
    }
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.TRAIL_ONLY === 'dealer') {
    await p.addStyleTag({content:'*{transition:none!important}'})
    const account = wallet([], {getItem:()=>null,setItem(){}})
    for(let i=0;i<6;i++) account.credit(freightPay(hauls[0],100,0))
    assert.equal(account.purchase(12),'bought')
    await p.evaluate(([key,value])=>localStorage.setItem(key, JSON.stringify(value)),[walletKey,account.data])
    await click('#garage')
    await click('[data-lot=dealer]')
    await click('[data-car="13"]')
    await step()
    assert.match(await p.innerText('#count'), /MERAPI 125/)
    for (const [w,h] of [[1360,790],[393,793],[793,393],[320,568]]) {
      await resize(w,h)
      await step()
      await shot('dealer-'+w)
      await tap('#choose')
      await tap('#cancelSale')
    }
    await tap('#choose')
    await tap('#buy')
    await tap('#choose')
    await step()
    assert.match(await p.innerText('#current'), /Motor Trail/)
    const saved = await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),walletKey)
    assert.equal(saved.balance,0)
    assert.equal(saved.garage.active,13)
    assert.deepEqual(saved.garage.bought,[12,13])
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.BEBEK_ONLY || process.env.TRAIL_ONLY) {
    const trail = !!process.env.TRAIL_ONLY
    const bike = trail ? '[data-car="13"]' : '[data-car="12"]'
    await p.keyboard.press('g')
    await p.locator(bike).scrollIntoViewIfNeeded()
    await shot('garasi')
    await click(bike)
    await step()
    assert.match(await p.innerText('#current'), trail ? /Motor Trail/ : /Motor Bebek/)
    await p.keyboard.press('t')
    await step()
    assert.equal(await p.innerText('#count'), trail ? '14 / 14' : '13 / 14')
    await shot('depan')
    const rotate = async (dx,dy) => {
      await p.mouse.move(420, 390)
      await p.mouse.down()
      await p.mouse.move(420 + dx, 390 + dy, {steps: 6})
      await p.mouse.up()
      await step()
    }
    await rotate(76,-13)
    await shot('samping')
    await rotate(255,10)
    await shot('belakang')
    await click('#choose')
    await step()
    await shot('jalan')
    await p.keyboard.press('c')
    await step()
    assert.equal(await p.innerText('#gear'), 'N')
    await shot('panel')
    await p.keyboard.down('w')
    for(let j=0;j<(trail ? 12 : 17);j++) await step()
    await p.keyboard.up('w')
    const kph = Number(await p.innerText('#speed'))
    assert(kph >= 21 && kph < 40)
    assert.equal(await p.innerText('#gear'), '2')
    await shot('gas')
    await p.keyboard.down('a')
    await p.keyboard.press('c')
    for(let j=0;j<5;j++) await step()
    await p.keyboard.up('a')
    await shot('belok')
    await p.keyboard.down('Space')
    for(let j=0;j<12;j++) await step()
    await p.keyboard.up('Space')
    await resize(390,780)
    await step()
    await tap('#garage')
    await p.locator(bike).scrollIntoViewIfNeeded()
    await tap(bike)
    await step()
    await shot('potret')
    await resize(780,390)
    await step()
    await tap('#horn')
    await step()
    await shot('lanskap')
    await tap('#cam')
    await step()
    await shot('panel-lebar')
    await resize(390,780)
    await step()
    await shot('panel-tegak')
    if(trail){
      assert.deepEqual(errors,[])
      return
    }
    await p.addStyleTag({ content: '*{transition:none!important}' })
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:9000})
      await tap(selector)
    }
    for (const courier of [false, true]) {
      await press('#work')
      await press(courier ? '#jobCourier' : '#jobOjek')
      assert.match(await p.innerText('.walletCard'), /Motor Bebek/)
      if (courier) {
        await press('[data-route-id="3"]')
        await press('#routeGo')
      } else await press('[data-order="1"]')
      await step()
      assert.match(await p.innerText('#current'), /Motor Bebek/)
      assert.match(await p.innerText('#fuel'), /Dinas/)
      assert(await p.locator('#fare').isVisible())
      await press('#work')
      await press(courier ? '#routeBack' : '#cancelOrder')
      await press(courier ? '#abortRoute' : '#cancelOrder')
      await step()
      assert(await p.locator('#fare').isHidden())
      assert.equal(await p.innerText('#work b'), 'Rp0')
      assert.doesNotMatch(await p.innerText('#fuel'), /Dinas/)
    }
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.TRUCKS_ONLY) {
    await p.keyboard.press('g')
    assert.equal(await p.locator('.grid button').count(), 14)
    await shot('garasi')
    for (const [id, name] of [[10,'Truk Boks'],[11,'Truk Bak']]) {
      await click('.grid button:nth-child('+(id+1)+')')
      await step()
      assert((await p.innerText('#current')).includes(name))
      await p.keyboard.press('t')
      await step()
      assert.equal(await p.innerText('#showName'),name)
      await shot('studio-'+id)
      await click('#choose')
      await p.keyboard.down('w')
      await step()
      await step()
      await p.keyboard.up('w')
      assert(Number(await p.innerText('#speed'))>0)
      await shot('jalan-'+id)
      await p.keyboard.press('c')
      await step()
      await shot('kabin-'+id)
      if(id===10)await p.keyboard.press('g')
    }
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.FORECAST_ONLY) {
    await forecastTouch(p,resize,step,tap,shot)
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.SOLAR_ONLY) {
    await solarControls(p,resize,step,tap,shot)
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.DEALER_ONLY) {
    await dealerJourney(p,resize,step,tap,shot,!!process.env.DEALER_TOUCH)
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.DAILY_ONLY) {
    await dailyTouch(p, resize, step, tap, shot)
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.FREIGHT_ONLY) {
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:10000})
      await tap(selector)
    }
    await step()
    await press('#work')
    await press('#jobFreight')
    await shot('rute-offline')
    await press('[data-haul="4"]')
    await press('#haulGo')
    for(const [w,h] of [[393,793],[793,393],[568,320],[320,568]]) {
      await resize(w,h)
      await step()
      const boxes=[]
      for(const selector of ['#fare','#work','#map','#cluster','#cam',...['w','s','a','d'].map(k=>'#touch [data-key='+k+']')]) {
        const box=await p.locator(selector).boundingBox()
        assert(box,selector)
        if(selector!=='#cluster'){
          assert(box.x>=0 && box.y>=0 && box.x+box.width<=w && box.y+box.height<=h,JSON.stringify({w,h,selector,box}))
          assert(await p.locator(selector).evaluate(el=>{
            const r=el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          }),selector)
        }
        for(const r of boxes)assert(box.x+box.width<=r.x || r.x+r.width<=box.x ||
          box.y+box.height<=r.y || r.y+r.height<=box.y,JSON.stringify({w,h,selector,box,r}))
        boxes.push({...box,selector})
      }
      assert.match(await p.innerText('#fare'),/Nguter/)
      await shot('nguter-'+w)
      await tap('#work')
      await press('#haulGo')
    }
    await tap('#fare')
    await step()
    assert.match(await p.innerText('#fare'),/Memuat/)
    await tap('#work')
    await press('#haulReturn')
    await press('#haulCancel')
    await step()
    assert(await p.locator('#fare').isHidden())
    assert.equal(await p.innerText('#work b'),'Rp0')
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.OPERATOR_ONLY) {
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:10000})
      await tap(selector)
    }
    await step()
    await press('#work')
    await press('#jobOperator')
    await shot('kontrak-offline')
    await press('[data-contract="2"]')
    await press('#operatorGo')
    for (const [w,h] of [[393,793],[793,393],[568,320],[320,568]]) {
      await resize(w,h)
      await step()
      const boxes=[]
      for (const selector of ['#operatorHud','#cam','#opHint','#opAction',...['q','e','j','k'].map(k=>'#extra [data-key='+k+']')]) {
        const rect=await p.locator(selector).boundingBox()
        assert(rect && rect.x>=0 && rect.y>=0 && rect.x+rect.width<=w && rect.y+rect.height<=h,selector)
        for (const r of boxes) assert(rect.x+rect.width<=r.x || r.x+r.width<=rect.x ||
           rect.y+rect.height<=r.y || r.y+r.height<=rect.y,JSON.stringify({w,h,selector,rect,r}))
        assert(await p.locator(selector).evaluate(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }),selector)
        boxes.push({...rect,selector})
      }
      assert.match(await p.innerText('#operatorHud'),/Nguter/)
      await shot('nguter-'+w)
      await tap('#operatorHud')
      await press('#operatorGo')
    }
    await tap('#operatorHud')
    await press('#operatorBack')
    await press('#operatorCancel')
    await step()
    assert(await p.locator('#operatorHud').isHidden())
    assert.equal(await p.innerText('#work b'),'Rp0')
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.FIRE_ONLY) {
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:10000})
      await tap(selector)
    }
    await resize(393,793)
    await step()
    await press('#work')
    await press('#jobFire')
    await shot('panggilan-offline')
    await press('[data-call="0"]')
    await press('#fireGo')
    await step()
    for(const [w,h] of [[393,793],[793,393],[568,320],[320,568]]) {
      await resize(w,h)
      await step()
      const boxes=[]
      for(const selector of ['#fireHud','#siren','#interact','#map','#cluster']){
        const rect=await p.locator(selector).boundingBox()
        assert(rect,selector)
        for(const r of boxes)assert(rect.x+rect.width<=r.x || r.x+r.width<=rect.x ||
           rect.y+rect.height<=r.y || r.y+r.height<=rect.y,JSON.stringify({w,h,selector,rect,r}))
        boxes.push({...rect,selector})
      }
      await tap('#siren')
      await step()
      await shot('respons-'+w)
      await tap('#interact')
      await step()
      assert.match(await p.innerText('#fireHud'),/Gerobak/)
      await tap('#fireHud')
      await press('#fireGo')
    }
    await tap('#fireHud')
    await press('#fireReturn')
    await press('#fireCancel')
    await step()
    assert(await p.locator('#fireHud').isHidden())
    assert.equal(await p.innerText('#work b'),'Rp0')
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.COURIER_ONLY || process.env.OJEK_ONLY) {
    const courier=!!process.env.COURIER_ONLY
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:9000})
      await tap(selector)
    }
    await resize(393,793)
    await step()
    await press('#work')
    await press(courier ? '#jobCourier' : '#jobOjek')
    await shot('order-offline')
    if(courier){
      await press('[data-route-id="3"]')
      await press('#routeGo')
    } else await press('[data-order="3"]')
    await step()
    for (const [w,h] of [[393,793],[793,393],[568,320],[320,568]]) {
      await resize(w,h)
      await step()
      const fare = await p.locator('#fare').boundingBox()
      const work = await p.locator('#work').boundingBox()
      const map = await p.locator('#map').boundingBox()
      assert(fare.x + fare.width <= work.x && fare.y + fare.height <= map.y,JSON.stringify({w,h,fare,work,map}))
      await tap('#fare')
      assert.match(await p.innerText('#fare'),courier ? /Ambil • Gramedia/ : /Jemput • Radya Pustaka/)
      await shot((courier?'ambil-':'jemput-')+w)
      await tap('#work')
      await press(courier?'#routeGo':'#resumeOrder')
    }
    await tap('#work')
    await press(courier?'#routeBack':'#cancelOrder')
    await press(courier?'#abortRoute':'#cancelOrder')
    await step()
    assert(await p.locator('#fare').isHidden())
    assert.equal(await p.innerText('#work b'),'Rp0')
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.DUTY_ONLY) {
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({timeout:9000})
      await tap(selector)
    }
    await resize(393,793)
    await step()
    await press('#rail')
    assert(await p.locator('#returnTrip').isHidden())
    await press('[data-line=back]')
    await press('[data-stop="1"]')
    assert(await p.locator('#returnTrip').isHidden())
    await press('[data-stop="0"]')
    await press('#returnTrip')
    await press('#railJob')
    assert.match(await p.innerText('.shiftHero'),/Wonogiri ↔ Purwosari/)
    await shot('balik')
    await press('#close')
    await press('#work')
    await shot('pilihan')
    await press('#jobRail')
    await press('[data-contract=out]')
    await press('[data-contract=outPP]')
    assert.match(await p.innerText('.shiftStats'),/500.000/)
    for (const [w,h] of [[320,568],[393,793],[793,393],[568,320]]) {
      await resize(w,h)
      assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth && d.scrollHeight<=d.clientHeight), 'dinas '+w)
      await shot('rute-'+w)
    }
    await press('#dutyGo')
    for (const [w,h] of [[568,320],[793,393],[320,568],[393,793]]) {
      await resize(w,h)
      await step()
      await shot('hud-'+w)
      const controls=await p.locator('#railControls').boundingBox()
      assert(controls.x>=0 && controls.x+controls.width<=w,JSON.stringify(controls))
      assert.match(await p.innerText('#shiftData'),/0.8 ruas/)
      assert(await p.locator('#closeDoors').isDisabled())
      assert(await p.locator('#alight').isHidden())
    }
    await press('#switchDuty')
    await press('#cancelDuty')
    await press('#resumeDuty')
    await press('#cancelDuty')
    await press('#endDuty')
    await step()
    assert(await p.locator('#closeDoors').isHidden())
    assert(await p.locator('#alight').isVisible())
    await press('#switchDuty')
    await step()
    assert.match(await p.innerText('#duty'),/PENUMPANG/)
    assert.equal(await p.evaluate(key=>localStorage.getItem(key), walletKey),null)
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.SHIFT_ONLY) {
    await p.addStyleTag({ content: '* { transition:none !important }' })
    const press = async selector => {
      await p.locator(selector).scrollIntoViewIfNeeded({ timeout: 8000 })
      await tap(selector)
    }
    const fits = async () => assert(await p.locator('dialog').evaluate(d => d.scrollWidth <= d.clientWidth))
    await resize(393, 793)
    await step()
    await press('#bus')
    await shot('bus-potret')
    await press('#shiftMenu')
    await fits()
    await shot('shift-potret')
    await press('#close')
    await press('#work')
    await press('#jobBST')
    await resize(320, 568)
    await fits()
    for (const [width, height] of [[320,568], [793,393], [568,320]]) {
      await resize(width, height)
      await fits()
      const button = await p.locator('#shiftGo').boundingBox()
      const panel = await p.locator('dialog').boundingBox()
      assert(button.y + button.height <= panel.y + panel.height, JSON.stringify({width, button, panel}))
      await shot('shift-' + width)
    }
    await press('#shiftGo')
    for (const [w, h] of [[320,568], [393,793], [793,393], [568,320]]) {
      await resize(w, h)
      await step()
      assert.match(await p.innerText('#shiftData'), /2 penumpang/)
      assert(await p.locator('#alight').isHidden())
      for (const selector of ['#shiftData', '#switchDuty', '#railCamera', '.manual.yellow']) {
        const box = await p.locator(selector).boundingBox()
        assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= w && box.y + box.height <= h, selector)
      }
      await shot('kabin-' + w)
    }
    await press('#switchDuty')
    await fits()
    await press('#cancelShift')
    await press('#undoShift')
    await press('#cancelShift')
    await press('#confirmShift')
    await step()
    assert(await p.locator('#shiftData').isHidden())
    assert(await p.locator('#alight').isVisible())
    assert.equal(await p.evaluate(key => localStorage.getItem(key), walletKey), null)
    assert.deepEqual(errors, [])
    return
  }
  if(process.env.JOBS_ONLY){
    await p.addStyleTag({content:'* { transition:none !important }'})
    const press=async selector=>{
      await p.locator(selector).scrollIntoViewIfNeeded()
      await tap(selector)
    }
    const check=async()=>{
      const box=await p.locator('#fare').boundingBox()
      const wallet=await p.locator('#work').boundingBox()
      const radar=await p.locator('#map').boundingBox()
      const exit=await p.locator('#interact').boundingBox()
      const cluster=await p.locator('#cluster').boundingBox()
      assert(box.x+box.width<=wallet.x && box.y+box.height<=radar.y,JSON.stringify({box,wallet,radar}))
      assert(wallet.y+wallet.height<=cluster.y && (wallet.x+wallet.width<=exit.x || exit.y+exit.height<=wallet.y),JSON.stringify({wallet,exit,cluster}))
    }
    await resize(393,793)
    await step()
    await press('#work')
    await shot('pilih-potret')
    await press('[data-pane="1"]')
    await press('[data-job="7"]')
    await step()
    assert.match(await p.innerText('#fare'), /Antar • Gladag/)
    await check()
    await shot('antar-potret')
    await resize(793,393)
    await step()
    await check()
    await shot('antar-lanskap')
    await resize(568,320)
    await step()
    await check()
    await shot('lanskap-kecil')
    await press('#work')
    await press('#endRide')
    await press('[data-pane="2"]')
    assert.match(await p.innerText('.walletCard'),/0 perjalanan/)
    await press('[data-pane="0"]')
    await press('[data-job="2"]')
    await step()
    assert.match(await p.innerText('#fare'), /Antar • Pasar Pon/)
    await resize(320,568)
    await step()
    await check()
    await press('#work')
    assert(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
    await shot('aktif-kecil')
    assert.deepEqual(errors,[])
    return
  }
  if(process.env.BATARA_ONLY){
    // Capture the selected route after the button and notification transitions.
    await p.addStyleTag({content:'* { transition: none !important; }'})
    const press=async selector=>{
      await p.locator(selector).scrollIntoViewIfNeeded()
      await tap(selector)
    }
    await resize(393,793)
    await step()
    await press('#rail')
    await press('[data-line=out]')
    await press('#returnTrip')
    assert.equal(await p.getAttribute('#returnTrip','aria-pressed'),'true')
    await shot('rute-potret')
    await press('[data-stop="2"]')
    await press('#visitPlatform')
    await step()
    assert.match(await p.innerText('#footTitle'),/Sukoharjo/)
    await shot('peron-potret')
    await resize(793,393)
    await step()
    await press('#rail')
    await press('[data-line=back]')
    assert.equal(await p.getAttribute('[data-line=back]','aria-pressed'),'true')
    assert.equal(await p.getAttribute('[data-line=out]','aria-pressed'),'false')
    assert.match(await p.innerText('#itinerary'),/Wonogiri → Purwosari/)
    await shot('rute-lanskap')
    await press('#drive')
    await step()
    assert.equal(await p.innerText('#station'),'Wonogiri')
    assert.match(await p.innerText('#boarding'),/Pasarnguter/)
    assert.match(await p.innerText('#duty'),/MASINIS/)
    await shot('masinis-lanskap')
    await press('#switchDuty')
    await resize(393,793)
    await step()
    assert.match(await p.innerText('#duty'),/PENUMPANG/)
    await shot('penumpang-potret')
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.WONOGIRI_ONLY || process.env.KARTASURA_ONLY || process.env.SUKOHARJO_ONLY) {
    const stops = process.env.WONOGIRI_ONLY ? wonogiriStops : process.env.SUKOHARJO_ONLY ? southStops : kartasuraStops
    for (const [w,h,label] of [[393,793,'potret'],[793,393,'lanskap']]) {
      await resize(w,h)
      for (const site of stops) {
        await tap('#map')
        const tab = stops === wonogiriStops ? '#wonogiriView' : '#southView'
        if (stops !== kartasuraStops && await p.getAttribute(tab,'aria-pressed') === 'false') {
          await tap(tab)
        }
        await p.locator('#'+site.id).scrollIntoViewIfNeeded()
        if (site === stops[0]) await shot('peta-'+label)
        await tap('#'+site.id)
        await step()
        assert.equal(await p.innerText('#road'),site.name)
        await shot(site.id+'-'+label)
        await tap('#interact')
        for(let i=0;i<8;i++)await step()
        assert(await p.locator('body.onFoot').count())
        await tap('#map')
        await p.locator('#returnCar').scrollIntoViewIfNeeded()
        await tap('#returnCar')
        await step()
        assert.match(await p.innerText('#interact'),/Masuk Sport GT/)
        await tap('#interact')
        for(let i=0;i<8;i++)await step()
        assert.equal(await p.locator('body.onFoot').count(),0)
      }
    }
    assert.deepEqual(errors,[])
    return
  }
  if (process.env.MANAHAN_ONLY || process.env.KERATON_ONLY || process.env.PASAR_GEDE_ONLY || process.env.HERITAGE_ONLY) {
    const palace = process.env.KERATON_ONLY
    const pasar = process.env.PASAR_GEDE_ONLY
    const museum = process.env.HERITAGE_ONLY
    const stops = museum ? [{ id: "heritage", name: "The Heritage Palace" }] : palace ? palaceStops : pasar ? [{ id: 'pasarGede', name: 'Pasar Gede' }] : [{ id: 'manahan', name: 'Stadion Manahan' }]
    const [u,v] = museum ? [-6970,-1775] : palace ? [879,900] : pasar ? [1380,-77] : [-1525,-1584]
    await p.keyboard.press('m')
    const box = await p.locator('#bigmap').boundingBox()
    await p.mouse.click(box.x + box.width * mapX(u), box.y + box.height * mapY(v))
    await step()
    assert.equal(await p.innerText('#road'), palace ? 'Keraton Surakarta' : stops[0].name)
    await shot('offline')
    for (const [w, h, label] of [[393, 793, 'potret'], [793, 393, 'lanskap']]) {
      await resize(w, h)
      for (const {id, name} of stops) {
        await tap('#map')
        await p.locator('#' + id).scrollIntoViewIfNeeded()
        if (id === 'manahan' || id === 'keraton' || pasar || museum) await shot('peta-' + label)
        await tap('#' + id)
        await step()
        assert.equal(await p.innerText('#road'), name)
        await shot(palace ? id + '-' + label : label)
      }
      await tap('#interact')
      for (let i = 0; i < 8; i++) await step()
      assert(await p.locator('body.onFoot').count())
      await tap('#map')
      await p.locator('#returnCar').scrollIntoViewIfNeeded()
      await tap('#returnCar')
      await step()
      assert.match(await p.innerText('#interact'), /Masuk Sport GT/)
      await tap('#interact')
      for (let i = 0; i < 8; i++) await step()
      assert.equal(await p.locator('body.onFoot').count(), 0)
    }
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.BALAPAN_ONLY) {
    await p.keyboard.press('m')
    await shot('peta')
    const box = await p.locator('#bigmap').boundingBox()
    await p.mouse.click(box.x + box.width * mapX(156), box.y + box.height * mapY(-1421))
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Solo Balapan')
    await shot('offline')
    await resize(393, 793)
    await tap('#map')
    await p.locator('#balapan').scrollIntoViewIfNeeded()
    await tap('#balapan')
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Solo Balapan')
    await shot('potret')
    for (const [width, height, label] of [[393, 793, 'peron-potret'], [793, 393, 'lanskap']]) {
      await resize(width, height)
      await tap('#map')
      assert.equal(await p.innerText('#platform'), 'Peron Solo Balapan')
      await p.locator('#platform').scrollIntoViewIfNeeded()
      await tap('#platform')
      await step()
      assert.equal(await p.innerText('#footTitle'), 'Peron Solo Balapan')
      assert(await p.locator('#interact').isDisabled())
      await p.locator('#interact').evaluate(b => Promise.all(b.getAnimations().map(a => a.finished)))
      await shot(label)
      await tap('[data-mode="rail"]')
      await step()
      assert.match(await p.innerText('#bearing span'), /Peron 1 Balapan · Tiba/)
      await tap('#map')
      await p.locator('#returnCar').scrollIntoViewIfNeeded()
      await tap('#returnCar')
      await step()
      assert.match(await p.innerText('#interact'), /Masuk Sport GT/)
    }
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.SOLO_KOTA_ONLY) {
    await p.keyboard.press('m')
    await shot('peta')
    const bounds = await p.locator('#bigmap').boundingBox()
    await p.mouse.click(bounds.x + bounds.width * mapX(1815), bounds.y + bounds.height * mapY(604))
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Solo Kota')
    await p.keyboard.press('m')
    await click('#soloKota')
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Solo Kota')
    await shot('stasiun-pc')
    await p.keyboard.press('n')
    await click('[data-stop="6"]')
    assert(await p.locator('#drive').isDisabled())
    assert(await p.locator('#ride').isDisabled())
    await shot('rute')
    await click('#visitPlatform')
    await step()
    assert.match(await p.innerText('#footTitle'), /Solo Kota/)
    await p.keyboard.press('n')
    await click('[data-stop="5"]')
    await click('#drive')
    await step()
    assert.equal(await p.innerText('#station'), 'Gladag')
    assert.match(await p.innerText('#boarding'), /Solo Kota/)
    await shot('masinis')
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.PURWOSARI_ONLY) {
    // No injected controls: exercise the bundled map, restart and cab on desktop.
    await p.keyboard.press('m')
    await shot('peta-pc')
    const bounds = await p.locator('#bigmap').boundingBox()
    const pick = (x, z) => p.mouse.click(bounds.x + bounds.width * x, bounds.y + bounds.height * z)
    await pick(.08, .8)
    assert.match(await p.textContent('#content p'), /Di luar area/)
    await pick(mapX(-2640), mapY(-898))
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Purwosari')
    await p.keyboard.press('m')
    await click('#purwosari')
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Purwosari')
    await shot('purwosari-pc')
    await p.keyboard.press('r')
    await step()
    assert.equal(await p.innerText('#road'), 'Stasiun Purwosari')
    await p.keyboard.press('n')
    assert.equal(await p.innerText('[data-stop][aria-pressed="true"]'), 'Purwosari')
    await shot('rute-pc')
    await click('#drive')
    await step()
    assert.match(await p.innerText('#duty'), /MASINIS/)
    assert.equal(await p.innerText('#station'), 'Purwosari')
    assert.match(await p.innerText('#boarding'), /Sriwedari/)
    await shot('masinis-pc')
    await p.keyboard.press('h')
    await step()
    assert.match(await p.innerText('#duty'), /PENUMPANG/)
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.RADAR_ONLY) {
    // Count actual 2D drawing calls while the 3D scene advances. Only the
    // static map layer should redraw its streets when the location jumps.
    await p.evaluate(() => {
      const proto = CanvasRenderingContext2D.prototype
      const draw = proto.drawImage, line = proto.lineTo
      window.mapCounts = { copies: 0, segments: 0 }
      proto.drawImage = function (source, ...args) {
        if (this.canvas.id === 'radar') {
          window.baseLayer = source
          mapCounts.copies++
        }
        return draw.call(this, source, ...args)
      }
      proto.lineTo = function (...args) {
        if (this.canvas === window.baseLayer) mapCounts.segments++
        return line.apply(this, args)
      }
    })
    await step()
    await step()
    const counts = () => p.evaluate(() => window.mapCounts)
    assert.deepEqual(await counts(), { copies: 2, segments: 0 })
    await p.keyboard.press('m')
    await shot('peta')
    await click('.row button:nth-child(1)')
    await step()
    const moved = await counts()
    assert.equal(moved.copies, 3)
    assert(moved.segments > 1000)
    await step()
    assert.deepEqual(await counts(), { copies: 4, segments: moved.segments })
    await shot('radar-sriwedari')
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.PERF_ONLY) {
    // Synthetic timestamps exercise the UI and report format, not device throughput.
    await tap('#pause')
    await tap('#performance')
    await tap('#startTest')
    await step()
    assert.equal(await p.getAttribute('#pause', 'data-seconds'), '30s')
    await tap('#pause')
    await tap('#resume')
    await p.evaluate(() => {
      nextFrame((window.testClock += 60000))
      nextFrame((window.testClock += 10000))
    })
    assert.equal(await p.getAttribute('#pause', 'data-seconds'), '20s')
    await resize(780, 390)
    await tap('#weather')
    await tap('#cam')
    await p.evaluate(() => nextFrame((window.testClock += 20000)))
    await resize(390, 780)
    assert.equal(await p.getAttribute('#pause', 'data-seconds'), null)
    await tap('#pause')
    await tap('#performance')
    assert.equal(await p.locator('#stats dd').nth(4).innerText(), '30.0 dtk')
    assert.equal(await p.locator('#stats dd').nth(5).innerText(), '2')
    await shot('hasil-potret')
    await p.locator('#saveTest').scrollIntoViewIfNeeded()
    const [file] = await Promise.all([p.waitForEvent('download'), tap('#saveTest')])
    const report = readFileSync(await file.path(), 'utf8')
    for (const label of ['FPS rata-rata', 'P95', 'Heap JS akhir', 'Muat awal', 'Grafis']) {
      assert(report.includes(label))
    }
    for (const phase of ['Navigasi hingga aset siap', 'Penyiapan adegan', 'Frame pertama'])
      assert.match(report, new RegExp(phase + ' • [0-9]+[.][0-9]{2} dtk'))
    assert.match(report, /FPS minimum \(1 dtk\) • 0/)
    assert.match(report, /Di bawah 45 FPS • 30 dari 30 dtk/)
    const counts = report.match(/FPS per detik aktif penuh • (.+)/)[1].split(', ').map(Number)
    assert.deepEqual(counts, Array.from({ length: 30 }, (_, i) => Number(i === 9 || i === 29)))
    assert.match(report, /0 dtk • Potret .*Sport GT .*Kejar • Cerah/)
    assert.match(report, /30 dtk • Lanskap .*Sport GT .*Pengemudi • Pagi/)
    assert.equal(report.split(' dtk • Potret').length, 2)
    await resize(780, 390)
    await p.locator('#startTest').scrollIntoViewIfNeeded()
    await shot('hasil-lanskap')
    await tap('#startTest')
    await step()
    await step()
    await tap('#pause')
    await p.locator('#performance').tap()
    assert.equal(await p.locator('#stats dd').nth(5).innerText(), '1')
    assert.doesNotMatch(await p.innerText('#stats'), /FPS minimum/)
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.HORNS_ONLY || process.env.AMBIENCE_ONLY) {
    // Observe the actual decoded buffers passed to Web Audio, including the
    // standalone build's data URLs. No playback or game methods are stubbed.
    await p.evaluate(() => {
      const names = new WeakMap()
      window.played = []
      const assets = new Map(Object.entries(window.localAssets || {}).map(([file, url]) => [url, file]))
      const bytes = Response.prototype.arrayBuffer
      Response.prototype.arrayBuffer = async function () {
        const data = await bytes.call(this)
        names.set(
          data,
          (assets.get(this.url) || this.url)
            .split('/')
            .at(-1)
            .replace(/\.mp3$/, ''),
        )
        return data
      }
      const decode = AudioContext.prototype.decodeAudioData
      AudioContext.prototype.decodeAudioData = async function (data) {
        const buffer = await decode.call(this, data)
        names.set(buffer, names.get(data))
        return buffer
      }
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        start.apply(this, args)
        window.played.push(names.get(this.buffer))
      }
    })
    if (process.env.AMBIENCE_ONLY) {
      const hear = async name => {
        try {
          await p.waitForFunction(n => played.includes('alam-' + n), name, { polling: 50, timeout: 8000 })
        } catch {
          assert.fail(name + ' • ' + await p.evaluate(() => played.join(', ')) + ' ' + errors)
        }
      }
      const key = async k => { await p.keyboard.press(k); await step() }
      const visit = async (id, clip) => {
        await p.keyboard.press('m')
        await click('#' + id)
        await step()
        await hear(clip)
        await shot(id)
      }
      await key('2')
      assert.deepEqual(await p.evaluate(() => played), [])
      await key('v')
      await hear('angin')
      await hear('burung')
      await hear('lalu-lintas')
      await key('3')
      await hear('deras')
      assert(!await p.evaluate(() => played.includes('alam-kabin')))
      await tap('#cam')
      await step()
      await hear('kabin')
      await p.keyboard.down('w')
      for (let i = 0; i < 9; i++) await step()
      await p.keyboard.up('w')
      await hear('jalan-basah')
      await shot('kabin')
      await key('2')
      await visit('pasarGede', 'pasar')
      await visit('balapan', 'stasiun')
      await p.keyboard.press('5')
      await p.locator('#solarRange').fill('1360')
      await click('#solarApply')
      await step()
      await hear('serangga')
      await shot('malam')
      await resize(390, 780)
      await step()
      await tap('#audio')
      await step()
      const before = await p.evaluate(() => [...played])
      await key('3')
      assert.deepEqual(await p.evaluate(() => played), before)
      await p.evaluate(() => played.length = 0)
      await tap('#audio')
      await step()
      await hear('deras')
      await hear('stasiun')
      await shot('sentuh')
      await p.keyboard.press('6')
      await click('[data-sky="3"]')
      await click('#applyWeather')
      for (let i = 0; i < 13; i++) await step()
      await hear('gerimis')
      console.log('Audio OK', before, await p.evaluate(() => played))
      assert.deepEqual(errors, [])
      return
    }
    const horns = () => p.evaluate(() => played.filter((x) => x?.startsWith('klakson-')))
    const honk = async (name, keyboard = false) => {
      const count = (await horns()).length
      assert(await p.locator('#horn').isVisible())
      if (keyboard) await p.keyboard.press('z')
      else await tap('#horn')
      await p.waitForFunction((n) => played.filter((x) => x?.startsWith('klakson-')).length > n, count, {
        polling: 50,
        timeout: 15000,
      })
      assert.equal((await horns()).at(-1), 'klakson-' + name)
      console.log('OK', name)
    }
    const hidden = async () => {
      assert(await p.locator('#horn').isHidden())
      const before = await horns()
      await p.keyboard.press('z')
      await step()
      assert.deepEqual(await horns(), before)
    }
    for (const width of [320, 360, 375, 412, 421, 431, 499, 530, 531, 390]) {
      await resize(width, 780)
      const fits = await p.evaluate(() => {
        const brand = document.querySelector('.brand').getBoundingClientRect()
        const buttons = [...document.querySelectorAll('nav button')].filter((b) => b.offsetWidth)
        return buttons.every((b) => {
          const box = b.getBoundingClientRect()
          return box.left >= brand.right && box.right <= innerWidth && box.width >= 30
        })
      })
      assert(fits, 'header width ' + width)
      if (width === 320) {
        await step()
        await shot('kontrol-320')
      }
    }
    await step()
    await honk('gt')
    await shot('klakson-potret')
    await resize(780, 390)
    await step()
    await honk('gt')
    await shot('klakson-lanskap')
    for (const [i, name] of [
      'gt',
      'matic',
      'sport',
      'sepeda',
      'papan',
      'exc',
      'damkar',
      'tangki',
      'mberr',
      'becak',
    ].entries()) {
      if (!i) continue
      await p.keyboard.press('g')
      await click('.grid button:nth-child(' + (i + 1) + ')')
      if (i === 6) await p.keyboard.press('h')
      await step()
      if (i === 6) await p.waitForFunction(() => played.includes('siren'), undefined, { polling: 100 })
      await honk(name, i % 2)
      if (i === 6) {
        assert.equal(await p.getAttribute('#siren', 'aria-pressed'), 'true')
        await shot('damkar-sirene')
      }
    }
    await tap('#bus')
    await click('[data-bst="2"]')
    await click('#rideBus')
    await step()
    await hidden()
    await tap('#switchDuty')
    await step()
    await honk('bst')
    await tap('#bus')
    await click('#backToStop')
    await step()
    await hidden()
    await p.keyboard.press('n')
    await click('[data-stop="3"]')
    await click('#ride')
    await step()
    await hidden()
    await p.keyboard.press('h')
    await step()
    await honk('rel')
    assert.equal(new Set(await horns()).size, 12)
    assert.equal((await horns()).length, 13)
    assert.deepEqual(errors, [])
    return
  }
  if (process.env.GRAPHICS_ONLY) {
    await tap('#pause')
    const buffer = () => p.evaluate(() => {
      const canvas = document.querySelector('#game')
      const gl = canvas.getContext('webgl2')
      return [gl.drawingBufferWidth, gl.drawingBufferHeight]
    })
    assert(await p.isDisabled('#applyQuality'))
    assert(await p.isChecked('#preferFPS'))
    await tap('#preferFPS')
    assert(await p.isEnabled('#applyQuality'))
    await p.selectOption('#resolution', '720p')
    assert.match(await p.textContent('#renderHint'), /720 × 1280/)
    assert(await p.isEnabled('#applyQuality'))
    await p.selectOption('#resolution', '1080p')
    assert.match(await p.textContent('#renderHint'), /1080 × 1920/)
    await p.selectOption('#quality', 'medium')
    await shot('grafis-potret')
    await Promise.all([p.waitForEvent('load'), tap('#applyQuality')])
    await p.waitForFunction(() => document.querySelector('#load')?.hidden, undefined, { polling: 200 })
    assert.equal(new URL(p.url()).searchParams.get('performance'), 'quality')
    assert.equal(new URL(p.url()).searchParams.get('quality'), 'medium')
    assert.equal(new URL(p.url()).searchParams.get('resolution'), '1080p')
    assert.deepEqual(await buffer(), [1080, 1920])
    await shot('full-hd-potret')
    await tap('#pause')
    assert.equal(await p.isChecked('#preferFPS'), false)
    assert.match(await p.innerText('#currentQuality'), /Sedang.*PCF.*1080 × 1920/)
    assert(await p.isDisabled('#applyQuality'))
    await p.setViewportSize({ width: 960, height: 540 })
    await p.waitForFunction(() => document.querySelector('#game').width === 1920, undefined, { polling: 100 })
    assert.deepEqual(await buffer(), [1920, 1080])
    assert.match(await p.textContent('#renderHint'), /1920 × 1080/)
    await tap('#resume')
    await step()
    await shot('full-hd-lanskap')
    await tap('#weather')
    await tap('#weather')
    await tap('#cam')
    await step()
    assert.match(await p.getAttribute('#weather', 'title'), /Hujan/)
    await shot('kokpit-lanskap')
    await tap('#pause')
    await p.selectOption('#quality', 'ultra')
    await p.selectOption('#resolution', 'auto')
    await p.locator('#preferFPS').scrollIntoViewIfNeeded()
    await tap('#preferFPS')
    await p.locator('#applyQuality').scrollIntoViewIfNeeded()
    await Promise.all([p.waitForEvent('load'), tap('#applyQuality')])
    await p.waitForFunction(() => document.querySelector('#load')?.hidden, undefined, { polling: 200 })
    const params = new URL(p.url()).searchParams
    assert.equal(params.get('performance'), 'mobile')
    assert.equal(params.get('quality'), 'ultra')
    assert.equal(params.has('resolution'), false)
    const scale = Math.min(1.6, Number(process.env.TEST_DPR || 1))
    assert.deepEqual(await buffer(), [Math.floor(960 * scale), Math.floor(540 * scale)])
    await tap('#pause')
    assert(await p.isChecked('#preferFPS'))
    assert(await p.isDisabled('#applyQuality'))
    assert.match(await p.innerText('#currentQuality'), /Ultra.*PCSS/)
    await shot('prioritas-fps')
    assert.deepEqual(errors, [])
    return
  }
  const checkMobileBus = async () => {
    await tap('#bus')
    await tap('[data-bst="2"]')
    await shot('bus-route')
    await tap('#driveBus')
    await step()
    assert.match(await p.innerText('#duty'), /BST 01.*PENGEMUDI/)
    assert.equal(await p.innerText('#station'), 'Ngarsopuro')
    const controls = await p.locator('#railControls').boundingBox()
    assert(controls.x >= 0 && controls.x + controls.width <= 390)
    await shot('bus-mobile')
    await tap('#switchDuty')
    await step()
    assert.match(await p.innerText('#duty'), /PENUMPANG/)
    await tap('#alight')
    await step()
    assert.equal(await p.innerText('#alight'), 'Batal turun')
    await shot('bus-seat')
    for (const label of ['Pagi', 'Hujan']) {
      await tap('#weather')
      await step()
      assert((await p.getAttribute('#weather', 'aria-label')).includes(label))
      assert.match(await p.innerText('#duty'), /PENUMPANG/)
    }
    await shot('rain-cabin')
    await resize(780, 390)
    await step()
    await tap('#alight')
    await step()
    assert.notEqual(await p.innerText('#alight'), 'Batal turun')
    await tap('#switchDuty')
    await step()
    assert.match(await p.innerText('#duty'), /PENGEMUDI/)
    for (const pad of await p.locator('#railControls button:visible').all()) {
      const r = await pad.boundingBox()
      assert(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= 780 && r.y + r.height <= 390)
    }
    await shot('bus-landscape')
    await tap('#bus')
    await tap('#backToStop')
    await step()
    await tap('[data-mode="cab"]')
    await step()
    assert.match(await p.innerText('#bearing span'), /Becak Ngarsopuro/)
    await shot('guide-landscape')
    await tap('#weather')
    await step()
    assert.match(await p.getAttribute('#weather', 'aria-label'), /Cerah/)
    await resize(390, 780)
    await step()
    await tap('[data-mode="rail"]')
    await step()
    assert.match(await p.innerText('#bearing span'), /Tangga Ngarsopuro/)
    await shot('guide-portrait')
    await tap('[data-mode="rail"]')
    await step()
    assert(!(await p.locator('#bearing').isVisible()))
  }
  if (process.env.BUS_ONLY) {
    await checkMobileBus()
    assert.deepEqual(errors, [])
    return
  }
  if (!process.env.FROM_BIKE) {
    await shot('solo')
    await p.keyboard.press('v')
    await step()
    await p.keyboard.press('x')
    for (let i = 0; i < 6; i++) await step()
    assert(await p.locator('#footHud').isVisible())
    await shot('foot')
    await p.keyboard.press('x')
    for (let i = 0; i < 6; i++) await step()
    assert(!(await p.locator('#footHud').isVisible()))
    await p.keyboard.press('m')
    await click('.row button:nth-child(8)')
    await step()
    await shot('crossing')
    await p.keyboard.press('m')
    await click('.row button:nth-child(2)')
    await step()
    await p.keyboard.press('c')
    await step()
    await shot('cockpit')
    await p.keyboard.press('r')
    await step()
    for (const [i, place] of [
      [1, 'sriwedari'],
      [5, 'radya-pustaka'],
      [6, 'danar-hadi'],
      [10, 'jawa-gambir'],
      [7, 'pasar-pon'],
    ]) {
      await p.keyboard.press('m')
      assert.equal(await p.locator('.row button').count(), 10)
      await click('.row button:nth-child(' + i + ')')
      await step()
      await shot(place)
    }
    await p.keyboard.press('m')
    await click('.row button:nth-child(4)')
    await step()
    await shot('triwindu')
    await p.keyboard.down('w')
    await step()
    await p.keyboard.up('w')
    assert(Number(await p.locator('#speed').textContent()) > 0)
    await p.keyboard.press('g')
    assert.equal(await p.locator('.grid button').count(), 14)
    await shot('garage')
    await click('.grid button:nth-child(7)')
    await p.keyboard.press('h')
    await step()
    assert.equal(await p.getAttribute('#siren', 'aria-pressed'), 'true')
    await p.keyboard.press('h')
    await step()
    assert.equal(await p.getAttribute('#siren', 'aria-pressed'), 'false')
    await p.keyboard.press('g')
    await click('.grid button:first-child')
    await p.keyboard.press('g')
    await click('#inspect')
    await step()
    await shot('studio')
    for (let i = 1; i <= 8; i++) {
      await click('#next')
      await step()
      if ([1, 2, 5, 6, 7, 8].includes(i)) await shot('vehicle-' + i)
    }
    await click('#choose')
    assert.match(await p.locator('#current').textContent(), /Mberr/)
    await step()
    await shot('mberr')
    await p.keyboard.down('a')
    await p.keyboard.down('w')
    for (let i = 0; i < 3; i++) await step()
    await p.keyboard.up('w')
    await p.keyboard.up('a')
    assert(Number(await p.locator('#speed').textContent()) > 0)
    await shot('mberr-lean')
    await p.keyboard.press('c')
    await step()
    await shot('mberr-cockpit')
    await p.keyboard.press('t')
    await click('#next')
    await step()
    assert.equal(await p.locator('#count').textContent(), '10 / 14')
    await shot('becak-studio')
    await click('#choose')
    assert.match(await p.locator('#current').textContent(), /Becak Solo/)
    await p.keyboard.press('m')
    await click('.row button:nth-child(1)')
    await p.keyboard.down('w')
    await step()
    await step()
    await p.keyboard.up('w')
    assert(Number(await p.locator('#speed').textContent()) > 0)
    await shot('becak-sriwedari')
    await p.keyboard.press('m')
    await click('.row button:nth-child(7)')
    await step()
    await shot('becak-pasar')
    assert.match(await p.innerText('#fare'), /Jemput • Pasar Pon/)
    await p.keyboard.press('b')
    await step()
    assert.match(await p.innerText('#fare'), /Antar • Masdon Library/)
    await shot('passenger')
    await p.keyboard.press('m')
    await click('.row button:nth-child(9)')
    await step()
    assert.match(await p.innerText('#fare'), /Jemput • Pasar Pon/)
    assert.match(await p.innerText('#fare'), /0 selesai/)
    await shot('city-walk')
    await resize(390, 780)
    const fare = await p.locator('#fare').boundingBox()
    await p.touchscreen.tap(fare.x + fare.width / 2, fare.y + fare.height / 2)
    await step()
    assert.match(await p.innerText('#fare'), /Antar • Masdon Library/)
    await shot('becak-mobile')
    await resize(1360, 790)
    await p.keyboard.press('c')
    await step()
    await shot('becak-driver')
  }
  await p.keyboard.press('g')
  await click('.grid button:nth-child(4)')
  // Isolate the pedal check from the moving traffic beside the City Walk rank.
  await p.keyboard.press('m')
  await click('.row button:nth-child(4)')
  await p.keyboard.down('w')
  await step()
  await p.keyboard.up('w')
  assert(Number(await p.locator('#speed').textContent()) > 0)
  assert.equal(await p.locator('#fare').isVisible(), false)
  await shot('pedal')
  await p.keyboard.press('g')
  await click('.grid button:nth-child(6)')
  await p.keyboard.down('j')
  await step()
  await p.keyboard.up('j')
  assert.match(await p.locator('#current').textContent(), /Excavator/)
  await shot('excavator')
  await p.keyboard.press('m')
  await shot('map')
  await click('.row button:nth-child(3)')
  await p.keyboard.press('c')
  await step()
  await shot('driver')
  for (let i = 0; i < 3; i++) {
    await p.keyboard.press('c')
    await step()
  }
  await resize(390, 780)
  await p.keyboard.press('r')
  await step()
  await shot('mobile')
  await p.keyboard.press('n')
  await click('[data-stop="3"]')
  const ride = await p.locator('#ride').boundingBox()
  await p.touchscreen.tap(ride.x + ride.width / 2, ride.y + ride.height / 2)
  await step()
  assert.match(await p.innerText('#duty'), /PENUMPANG/)
  assert.equal(await p.innerText('#station'), 'Ngarsopuro')
  assert.equal(await p.locator('#railControls .manual').first().isVisible(), false)
  await shot('rail-mobile')
  await p.keyboard.press('h')
  await step()
  assert.match(await p.innerText('#duty'), /MASINIS/)
  const pads = await p.locator('#railControls').boundingBox()
  assert(pads.x >= 0 && pads.x + pads.width <= 390)
  assert(await p.locator('#railControls .manual').first().isVisible())
  await shot('rail-pads')
  await resize(1360, 790)
  await step()
  assert.match(await p.innerText('#railCamera'), /Kabin/)
  await shot('rail-cab')
  for (const [camera, name] of [
    ['Gerbong', 'interior'],
    ['Luar', 'station'],
    ['Pintu', 'door'],
    ['Jendela', 'window'],
  ]) {
    await p.keyboard.press('c')
    await step()
    assert.ok((await p.innerText('#railCamera')).includes(camera))
    await shot('rail-' + name)
  }
  assert.deepEqual(errors, [])
}
try {
  await run()
} finally {
  await browser.close()
}
