import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { hornClip } from '../src/sfx.mjs'

const out = process.env.SHOTS || 'screenshots/armada-offline'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
try {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 1280, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 120))
  })
  page.on('request', (req) => {
    if (!req.url().startsWith('data:')) errors.push(req.url().slice(0, 120))
  })
  await page.context().setOffline(true)
  const html = readFileSync('dist/Galeri-Armada.html', 'utf8')
  assert(!/solo\.json|gt\.glb.{0,3}data:model|game\.js/.test(html))
  await page.setContent(html)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  assert.deepEqual(errors, [])
  const shot = (name) => page.screenshot({ path: out + '/' + name + '.jpg', quality: 94, fullPage: true })
  const tap = (selector) => page.locator(selector).tap()
  const select = (i) => page.locator('#grid button').nth(i).tap()
  assert.equal(await page.locator('#grid button').count(), 16)
  await shot('galeri')
  await tap('#compare')
  await select(8)
  await shot('banding')
  await tap('.pair article:last-child .sounds button:last-child')
  await page.waitForFunction(() => playing?.player?.currentTime > 0)
  await tap('.pair article:first-child .focus')
  assert(await page.evaluate(() => !playing))
  await select(8)
  assert.deepEqual(await page.locator('article h2').allTextContents(), ['Sport GT', 'Damkar'])
  await tap('#back')
  await page.setViewportSize({ width: 390, height: 780 })
  await shot('banding-ponsel')
  await tap('.pair article:first-child .focus')
  await select(15)
  await tap('#compare')
  await shot('kereta-ponsel')
  assert.equal(await page.textContent('article h2'), 'Batara Kresna')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.textContent('article h2'), 'Sport GT')
  await page.keyboard.press('ArrowLeft')
  await tap('#info')
  assert.match(await page.innerText('pre'), /GETAS Productions/)
  await page.keyboard.press('Escape')
  for (const [width, height] of [
    [320, 568],
    [390, 780],
    [780, 390],
    [1280, 900],
  ]) {
    await page.setViewportSize({ width, height })
    for (let i = 0; i < 2; i++) {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'width ' + width)
      await tap('#compare')
    }
  }
  await page.setViewportSize({ width: 320, height: 568 })
  await select(15)
  assert(await page.evaluate(() => document.querySelector('#stage').getBoundingClientRect().top >= -1))
  await page.setViewportSize({ width: 1280, height: 900 })
  const seen = new Set()
  let played = 0
  for (let i = 0; i < 16; i++) {
    await select(i)
    const id = await page.evaluate(() => vehicles[picks[0]].id)
    seen.add(id)
    const expected = readFileSync('assets/sfx/' + hornClip(id) + '.mp3').toString('base64')
    assert.equal(
      await page.evaluate((b) => vehicles[picks[0]].audio[0].source.endsWith(',' + b), expected),
      true,
    )
    for (const [side, suffix] of [
      ['front', 'depan'],
      ['back', 'belakang'],
    ]) {
      await tap('#' + side)
      const bytes = readFileSync('docs/armada/' + id + '-' + suffix + '.jpg').toString('base64')
      assert(
        await page.evaluate(async (b) => {
          const img = document.querySelector('article img')
          await img.decode()
          return img.src.endsWith(',' + b) && img.naturalWidth > 0
        }, bytes),
      )
    }
    if (id === 12) {
      await tap('#front')
      assert.match(await page.textContent('.count'), /13.*16/)
      await shot('bebek')
    }
    if (id === 13) {
      await tap('#front')
      assert.match(await page.textContent('.count'), /14.*16/)
      await shot('trail')
      await page.setViewportSize({width:320,height:568})
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await shot('trail-potret')
      await page.setViewportSize({width:1280,height:900})
    }
    const buttons = page.locator('.sounds button')
    for (let j = 0; j < (await buttons.count()); j++) {
      if (j === 0 && i === 0) await page.keyboard.press('z')
      else await buttons.nth(j).tap()
      await page.waitForFunction(() => playing?.player?.currentTime > 0, null, { timeout: 4000 })
      assert.equal(await page.locator('.sounds [aria-pressed=true]').count(), 1)
      await buttons.nth(j).tap()
      assert(await page.evaluate(() => !playing))
      played++
    }
  }
  assert.equal(seen.size, 16)
  assert.equal(played, 36)
  assert.equal(
    await page.evaluate(() => new Set(vehicles.flatMap((v) => v.audio.map((a) => a.source))).size),
    29,
  )
  await page.keyboard.press('z')
  await page.keyboard.press('ArrowRight')
  assert(await page.evaluate(() => !playing))
  assert.deepEqual(errors, [])
  console.log('16 moda, 32 gambar, 36 tombol audio, 29 rekaman, 4 ukuran layar, tanpa jaringan OK')
} finally {
  await browser.close()
}
