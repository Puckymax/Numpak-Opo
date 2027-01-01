// Test each input on a controlled animation frame so software WebGL can run in CI.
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
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 790 } })
  p.setDefaultTimeout(240000)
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
  if (process.env.OFFLINE) {
    await p.context().setOffline(true)
    await p.evaluate(controlledFrames)
    await p.setContent(readFileSync('dist/Numpak-Opo.html', 'utf8'))
  } else {
    await p.addInitScript(controlledFrames)
    await p.goto('http://localhost:3000/')
  }
  const step = async () => p.evaluate(() => window.nextFrame(performance.now() + 100))
  const shot = async (name) => {
    await p.screenshot({ path: out + '/' + name + '.jpg', quality: 94 })
    console.log(name)
  }
  const click = async (s) => p.evaluate((s) => document.querySelector(s).click(), s)
  await p.waitForFunction(() => document.querySelector('#load').hidden, undefined, { polling: 300 })
  await shot('solo')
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
    [7, 'pasar-pon'],
  ]) {
    await p.keyboard.press('m')
    assert.equal(await p.locator('.row button').count(), 9)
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
  assert.equal(await p.locator('.grid button').count(), 10)
  await shot('garage')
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
  assert.equal(await p.locator('#count').textContent(), '10 / 10')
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
  await p.keyboard.press('m')
  await click('.row button:nth-child(9)')
  await step()
  await shot('city-walk')
  await p.keyboard.press('c')
  await step()
  await shot('becak-driver')
  await p.keyboard.press('g')
  await click('.grid button:nth-child(4)')
  await p.keyboard.down('w')
  await step()
  await p.keyboard.up('w')
  assert(Number(await p.locator('#speed').textContent()) > 0)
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
  await p.setViewportSize({ width: 390, height: 780 })
  await p.keyboard.press('r')
  await step()
  await shot('mobile')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
