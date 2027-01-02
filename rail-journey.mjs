import assert from 'node:assert/strict'
import { walletKey } from './src/economy.mjs'
import { shiftPay } from './src/shift.mjs'

const bst = {
  kind: 'bst',
  plan: 1,
  passengers: 6,
  skipped: [],
  impacts: 0,
  hardBrakes: 0,
  seconds: 515,
  allowance: 275,
  deadline: 270,
}
const saved = {
  balance: 65000,
  count: 2,
  stars: 10,
  history: [
    { ...bst, ...shiftPay(bst) },
    { kind: 'becak', job: 2, price: 8000, tip: 2000, stars: 5, impacts: 0, detour: false },
  ],
}

export async function seedRailWallet(page) {
  await page.addInitScript(
    ([key, json]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, json)
    },
    [walletKey, JSON.stringify(saved)],
  )
}

export async function railJourney(p, shots, touch) {
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const account = () => p.evaluate(() => journey.trips.account.data)
  const click = (s) => (touch ? p.locator(s).tap({ timeout: 20000 }) : p.locator(s).click({ timeout: 20000 }))
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const session = touch && (await p.context().newCDPSession(p))
  async function throttle(on) {
    if (!touch) return on ? p.keyboard.down('w') : p.keyboard.up('w')
    const b = await p.locator('#railControls [data-key=w]').boundingBox()
    await session.send('Input.dispatchTouchEvent', {
      type: on ? 'touchStart' : 'touchEnd',
      touchPoints: on ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] : [],
    })
  }
  await p.addStyleTag({ content: '* { transition:none !important }' })
  assert.deepEqual(await account(), saved)
  if (touch) {
    await click('#work')
    await click('#jobRail')
    await click('[data-contract=out]')
    await click('[data-contract=outPP]')
  } else {
    await p.keyboard.press('n')
    await shot('menu')
    await click('#railJob')
  }
  await shot('dinas')
  await click('#dutyGo')
  await step(0.2)
  if (!touch) {
    await p.keyboard.press('h')
    await click('#cancelDuty')
    await click('#resumeDuty')
    await click('#dutyGo')
    await p.keyboard.press('e')
    await click('#dutyGo')
    await p.keyboard.press('k')
  }
  await throttle(true)
  await step(8)
  await throttle(false)
  assert(await p.locator('#closeDoors').isEnabled())
  assert.equal(await p.evaluate(() => journey.line.current.name), 'Purwosari')
  await shot('siap')
  const stops = touch
    ? [
        'Solo Kota',
        'Sukoharjo',
        'Pasarnguter',
        'Wonogiri',
        'Pasarnguter',
        'Sukoharjo',
        'Solo Kota',
        'Purwosari',
      ]
    : ['Sriwedari', 'Danar Hadi', 'Ngarsopuro', 'Pasar Pon', 'Gladag', 'Solo Kota']
  for (const [i, name] of stops.entries()) {
    if (i) {
      if (i === 4 && touch) {
        await step(12)
        assert.equal(await p.evaluate(() => journey.line.direction), -1)
        await shot('kabin-balik')
        await step(4)
      } else await step(8)
    }
    assert(await p.locator('#closeDoors').isEnabled(), name)
    if (touch) await click('#closeDoors')
    else await p.keyboard.press('k')
    await throttle(true)
    await step(0.5)
    assert.equal(await p.evaluate(() => journey.line.speed), 0)
    assert(await p.locator('#closeDoors').isDisabled())
    await step(10)
    await throttle(false)
    if (touch) await click('#holdPower')
    else await p.keyboard.press('l')
    await step(.1)
    assert.equal(await p.getAttribute('#holdPower','aria-pressed'),'true')
    if (i === 0) {
      await shot('kabin')
      if (!touch) {
        await p.keyboard.press('c')
        await p.keyboard.press('c')
        await step(2)
        await shot('lintas')
      }
    }
    const stop = await p.evaluate(() => journey.nextPlatform())
    assert.equal(await p.evaluate(()=>journey.line.powerHeld),false)
    assert.equal(stop.station, name)
    assert.deepEqual(await account(), saved)
    console.log(i + 1, name)
    if (i === 1) {
      await click('#switchDuty')
      await shot('status')
      await click('#dutyGo')
    }
  }
  await step(4.1)
  assert.deepEqual(await account(), saved)
  await step(0.4)
  const paid = await account()
  console.log(paid.history[0])
  assert.equal(paid.balance, touch ? 565000 : 155000)
  assert.equal(paid.count, 3)
  assert.deepEqual(
    paid.history.map((h) => h.kind),
    ['rail', 'bst', 'becak'],
  )
  await shot('gaji')
  if (touch) {
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [793, 393],
    ]) {
      await p.setViewportSize({ width, height })
      await shot('gaji-' + width)
      assert(
        await p
          .locator('dialog')
          .evaluate((d) => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight),
        'Gaji ' + width,
      )
    }
  }
  await click('#dutyHistory')
  assert.equal(await p.locator('.offer').count(), 3)
  await shot('riwayat')
  await click('#reportBack')
  await click('#dutyExit')
  assert((await step(0.3)).walking)
  assert.deepEqual(await account(), paid)
  if (!touch) {
    await p.reload()
    await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
    assert.deepEqual(await account(), paid)
    await p.keyboard.press('4')
    await click('[data-job="2"]')
    await step(0.1)
    await p.keyboard.press('4')
    await click('#jobRail')
    assert(await p.locator('#dutyGo').isDisabled())
  }
  console.log('Dinas OK', paid.balance)
}
