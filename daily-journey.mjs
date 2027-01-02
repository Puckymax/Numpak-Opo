import assert from 'node:assert/strict'
import { contracts, wages } from './src/operator.mjs'
import { hauls, freightPay } from './src/freight.mjs'
import { soloDay } from './src/daily.mjs'
import { wallet, walletKey } from './src/economy.mjs'

export async function dailyJourney(p, shots) {
  const click = (selector) => p.locator(selector).click({ timeout: selector === '#garage' ? 90000 : 12000 })
  const step = (t) => p.evaluate((t) => journey.step(t), t)
  const action = () => p.keyboard.press('b')
  const hold = async (key, dt) => {
    await p.keyboard.down(key)
    await step(dt)
    await p.keyboard.up(key)
  }
  const shot = async (name) => {
    if (!shots) return
    await p.evaluate(() => journey.render())
    await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  const account = () => p.evaluate(() => journey.trips.account.data)
  async function board() {
    await click('#work')
    await click('#jobDaily')
    assert.equal(await p.locator('[data-profession]').count(), 8)
  }
  await p.addStyleTag({ content: '*{transition:none!important}' })
  if (process.env.CAREER) {
    await click('#garage')
    await click('[data-lot=personal]')
    await click('[data-car="3"]')
    await step(0.1)
    assert.match(await p.innerText('#current'), /Sepeda/)
  }
  await board()
  assert(await p.locator('#dayClaim').isDisabled())
  await shot('awal')
  for (const [kind, target] of Object.entries({
    bst: '#shiftGo',
    rail: '[data-contract=out]',
    ojek: '[data-order]',
    courier: '[data-route-id]',
    fire: '[data-call]',
  })) {
    await click('[data-profession=' + kind + ']')
    assert(await p.locator(target).first().isVisible(), kind)
    await click('#close')
    await board()
  }
  assert.equal((await account()).count, 0)
  await click('[data-profession=becak]')
  await click('[data-job="2"]')
  await step(0.1)
  await board()
  assert.equal(await p.locator('[data-profession]:disabled').count(), 8)
  await click('#close')
  await p.evaluate(() => journey.cycleJob())
  await action()
  await click('#keepDriving')
  await step(0.1)
  if (process.env.CAREER) assert.match(await p.innerText('#current'), /Sepeda/)
  await board()
  assert.equal(await p.locator('.dayGrid .earned').count(), 1)
  await shot('becak')
  await click('[data-profession=operator]')
  await click('[data-contract="0"]')
  await click('#operatorGo')
  await step(0.1)
  const left = contracts[0].source > 0
  for (let i = 0; i < contracts[0].loads; i++) {
    await hold(left ? 'q' : 'e', 2.45)
    await hold('k', 1.3)
    await action()
    await step(1)
    await hold('j', 1.3)
    await hold(left ? 'e' : 'q', 2.45)
    await action()
    await step(1)
  }
  await click('#operatorFree')
  await step(0.2)
  if (process.env.CAREER) assert.match(await p.innerText('#current'), /Sepeda/)
  await board()
  assert.equal(await p.locator('.dayGrid .earned').count(), 2)
  await click('[data-profession=freight]')
  await click('[data-haul="0"]')
  await click('#haulGo')
  await step(0.1)
  await action()
  await step(5.1)
  await p.keyboard.down('w')
  await step(3)
  await p.evaluate(() => journey.haulTo(12))
  await p.keyboard.up('w')
  await hold('s', 2.7)
  await action()
  await step(3.1)
  await click('#haulFree')
  await step(0.2)
  if (process.env.CAREER) assert.match(await p.innerText('#current'), /Sepeda/)
  const saved = await account()
  assert.equal(saved.count, 3)
  assert.equal(saved.daily.income, saved.balance)
  assert.deepEqual(saved.daily.kinds, ['becak', 'operator', 'freight'])
  assert.equal(saved.daily.streak, 1)
  await click('#work')
  await shot('pekerjaan')
  await click('#jobDaily')
  await shot('target')
  assert.match(await p.innerText('#dayClaim'), /27\.500/)
  await click('#dayClaim')
  await shot('dompet')
  const paid = await account()
  assert.equal(paid.balance, saved.balance + 27500)
  assert.deepEqual(paid.history, saved.history)
  assert.equal(await p.locator('#work.rewardReady').count(), 0)
  await p.reload()
  await p.waitForFunction(() => !!window.journey?.step, undefined, { polling: 200 })
  assert.deepEqual(await account(), paid)
  await board()
  assert(await p.locator('#dayClaim').isDisabled())
  console.log('Tiga profesi, penghasilan', saved.balance, 'saldo setelah klaim dan muat ulang', paid.balance)
}

// Build a three-day save with the same receipt validators as normal gameplay.
export async function dailyTouch(p, resize, step, tap, shot) {
  let day = soloDay() - 2
  const a = wallet([{}], { getItem: () => null, setItem: () => {} }, () => day)
  for (let i = 0; i < 3; i++, day++) {
    a.credit({ job: 0, price: 8000, tip: 2000, stars: 5, impacts: 0, detour: false })
    a.credit(wages(contracts[0], 23, 0))
    a.credit(freightPay(hauls[0], 100, 0))
    if (i < 2) a.claimDaily()
  }
  await p.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [walletKey, a.data])
  await p.addStyleTag({ content: '*{transition:none!important}' })
  const press = async (selector) => {
    await p.locator(selector).scrollIntoViewIfNeeded({ timeout: 10000 })
    await tap(selector)
  }
  await step()
  await press('#work')
  await press('#jobDaily')
  assert.match(await p.innerText('#dayClaim'), /37\.500/)
  for (const [w, h] of [
    [393, 793],
    [793, 393],
    [320, 568],
    [568, 320],
  ]) {
    await resize(w, h)
    await step()
    await p.evaluate(() => (document.querySelector('dialog').scrollTop = 0))
    assert(await p.locator('.dayBoard').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await shot('sentuh-' + w)
    const box = await p.locator('#dayClaim').boundingBox()
    assert(box.y + box.height <= h, 'Tombol klaim terpotong pada lebar ' + w)
  }
  await press('#dayClaim')
  assert(await p.locator('#dayClaim').isDisabled())
  const paid = await p.evaluate((key) => JSON.parse(localStorage.getItem(key)), walletKey)
  assert.equal(paid.balance, a.data.balance + 37500)
  await resize(393, 793)
  await p.evaluate(() => {
    const now = Date.now()
    Date.now = () => now + 86400000
  })
  await p.waitForFunction(() => document.querySelectorAll('.earned').length === 0, undefined, {
    polling: 250,
    timeout: 5000,
  })
  assert.match(await p.innerText('.dayPrize'), /15\.000/)
  await shot('esok')
  await press('#dayBack')
  await press('#jobDaily')
  await press('[data-profession=freight]')
  assert.equal(await p.locator('[data-haul]').count(), 5)
  console.log('Bonus tiga hari, rotasi, klaim, ganti hari dan navigasi sentuh lulus')
}
