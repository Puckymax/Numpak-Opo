import assert from 'node:assert/strict'
import { wallet, walletKey, dailyKey } from './src/economy.mjs'
import { wages, contracts } from './src/operator.mjs'
import { catalog } from './src/dealer.mjs'

export async function dealerJourney(p, resize, step, tap, shot, touch) {
  const press = async (s) => {
    const button = p.locator(s)
    if (!touch) return button.click({ timeout: 90000 })
    await button.scrollIntoViewIfNeeded({ timeout: 30000 })
    await tap(s)
  }
  const data = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), walletKey)
  const style = () => p.addStyleTag({ content: '*{transition:none!important}' })
  await style()
  await step()
  await press('#garage')
  await press('[data-lot=personal]')
  assert.equal(await p.locator('[data-car]').count(), 1)
  await press('#visitLot')
  assert.equal(await p.locator('[data-car]').count(), catalog.length)
  await press('[data-car="0"]')
  await step()
  assert(await p.locator('#choose').isDisabled())
  await shot('belum-cukup')
  await press('#back')
  await press('#close')
  // Simulate an existing 4I player with two completed contracts and an unclaimed bonus.
  const a = wallet([], { getItem: () => null, setItem: () => {} })
  for (let i = 0; i < 2; i++) a.credit(wages(contracts[0], 23, 0))
  await p.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [dailyKey, a.data])
  await press('#work')
  await press('#jobDaily')
  await press('#dayClaim')
  await press('#close')
  const before = await data()
  assert.equal(before.balance, 142500)
  await press('#garage')
  await press('[data-lot=dealer]')
  await shot('dealer')
  await press('[data-car="1"]')
  await step()
  await shot('matic')
  if (touch) {
    for (const [width, height] of [
      [793, 393],
      [320, 568],
      [568, 320],
      [393, 793],
    ]) {
      await resize(width, height)
      await step()
      await shot('layar-' + width)
      await press('#choose')
      await press('#cancelSale')
    }
  } else {
    await p.mouse.move(500, 330)
    await p.mouse.down()
    await p.mouse.move(755, 360, { steps: 6 })
    await p.mouse.up()
    await step()
    await shot('putar')
    for (let j = 1; j <= catalog.length; j++) {
      await p.keyboard.press('d')
      await step()
      assert.equal(
        await p.locator('#showName').textContent(),
        await p
          .locator('[data-car="' + catalog[(catalog.indexOf(1) + j) % catalog.length] + '"] b')
          .textContent(),
      )
    }
  }
  await press('#choose')
  await shot('konfirmasi')
  assert.match(await p.innerText('#sale'), /Rp17\.500/)
  await press('#cancelSale')
  assert.deepEqual(await data(), before)
  await press('#choose')
  await press('#buy')
  await shot('terbeli')
  assert.match(await p.innerText('#lotSpecs'), /berhasil/)
  await press('#choose')
  await step()
  const paid = await data()
  assert.equal(paid.balance, 17500)
  assert.deepEqual(paid.garage.bought, [1])
  assert.equal(paid.garage.active, 1)
  assert.deepEqual(paid.daily, before.daily)
  assert.deepEqual(paid.history, before.history)
  assert.match(await p.innerText('#current'), /Matic/)
  await shot('karier')
  await press('#garage')
  await shot('pribadi')
  await press('#close')
  await p.reload()
  await p.waitForFunction(() => document.querySelector('#load')?.hidden, undefined, { polling: 300 })
  await style()
  assert.match(await p.innerText('#current'), /Matic/)
  assert.deepEqual(await data(), paid)
  await press('#work')
  await press('[data-job="2"]')
  await step()
  assert.match(await p.innerText('#current'), /Becak/)
  await press('#work')
  await press('#endRide')
  await press('#close')
  await step()
  assert.match(await p.innerText('#current'), /Matic/)
  assert.deepEqual(await data(), paid)
  await press('#garage')
  await press('[data-lot=dealer]')
  await press('[data-car="1"]')
  await step()
  assert.match(await p.innerText('#choose'), /karier/)
  await press('#back')
  await press('[data-lot=free]')
  await press('[data-car="0"]')
  await step()
  assert.match(await p.innerText('#current'), /Sport GT/)
  assert.deepEqual((await data()).garage, { ...paid.garage, active: null })
  console.log('Migrasi, bonus, pembelian, muat ulang, pinjaman dan mode bebas lulus')
}
