import {
  createElement,
  ShoppingBasket,
  CircleCheck,
  Milk,
  CupSoda,
  Droplets,
  Cookie,
  Sandwich,
  CakeSlice,
  Soup,
  Coffee,
  Package,
} from 'lucide'
import { goods, sections, bill, basketLimit } from './groceries.mjs'
import { rupiah } from './economy.mjs'

const icons = [CupSoda, Milk, Droplets, Cookie, Sandwich, CakeSlice, Soup, Coffee, Package]
const $ = (s) => document.querySelector(s)
const icon = (s) => createElement(s, { 'aria-hidden': 'true' })
export function shopping(action, cart, account, dialog, close, updateWallet) {
  const till = action.type === 'checkout'
  function draw(note = '') {
    account.refresh()
    updateWallet()
    const expected = bill(account.data.groceries ?? {}).count
    const { count, total } = bill(cart)
    const rest = account.data.balance - total
    const items = goods.filter(({ sku }, i) => (till ? cart[sku] : Math.floor(i / 3) === action.section))
    const hint =
      !count && till
        ? 'Keranjang kosong. Pilih barang di rak atau kulkas.'
        : count === basketLimit && !till
          ? 'Keranjang penuh. Bayar di kasir atau kurangi jumlah.'
          : rest < 0
            ? 'Saldo kurang ' + rupiah(-rest)
            : till
              ? 'Sisa setelah bayar ' + rupiah(rest)
              : 'Bayar di kasir sebelah kanan pintu masuk.'
    dialog(
      till ? 'Kasir Laras Mart' : sections[action.section],
      `<section class="mart">
    <div class="martHead"><b>Laras Mart</b><span>Saldo &nbsp; ${rupiah(account.data.balance)}</span></div>
    ${items
      .map(
        ({ name, sku, size, price }) => `<div class="martItem">
      <span>${name}<small>${size} · ${rupiah(price)}</small></span>
      <button aria-label="Kurangi ${name}" data-less="${sku}" ${!cart[sku] ? 'disabled' : ''}>−</button>
      <b>${cart[sku] || 0}</b>
      <button aria-label="Tambah ${name}" data-more="${sku}" ${count >= basketLimit ? 'disabled' : ''}>+</button>
    </div>`,
      )
      .join('')}
    <div class="martTotal" aria-live="polite">${count} / ${basketLimit} barang <b>${rupiah(total)}</b></div>
    <p role="status">${note || hint}</p>
    <footer>${count ? '<button id="clearBasket">Kosongkan</button>' : ''}
    ${till && count ? `<button class="yellow" id="payGroceries" ${rest < 0 ? 'disabled' : ''}>Bayar ${rupiah(total)}</button>` : '<button class="yellow" id="keepShopping">Lanjut belanja</button>'}</footer></section>`,
    )
    $('.martTotal').prepend(icon(ShoppingBasket))
    for (const [i, row] of document.querySelectorAll('.martItem').entries()) {
      row.prepend(icon(icons[goods.indexOf(items[i])]))
      const { sku } = items[i]
      for (const [key, delta] of [
        ['less', -1],
        ['more', 1],
      ]) {
        const selector = '[data-' + key + '="' + sku + '"]'
        $(selector).onclick = () => {
          const qty = (cart[sku] || 0) + delta
          if (qty) cart[sku] = qty
          else delete cart[sku]
          draw()
          $(selector)?.focus({ preventScroll: true })
        }
      }
    }
    if (count)
      $('#clearBasket').onclick = () => {
        clear()
        draw()
      }
    if (!till || !count) {
      $('#keepShopping').onclick = close
      return
    }
    $('#payGroceries').onclick = () => {
      $('#payGroceries').disabled = true
      if (account.checkout(cart, expected) !== 'bought')
        return draw('Saldo atau transaksi berubah. Periksa ulang keranjang.')
      const lines = items
        .map(
          ({ sku, name, price }) =>
            `<div class="martItem">${cart[sku]} × ${name}<b>${rupiah(cart[sku] * price)}</b></div>`,
        )
        .join('')
      clear()
      updateWallet()
      dialog(
        'Laras Mart',
        `<section class="mart">
        <div class="martHead"><b>Lunas</b> ${count} barang</div>
        ${lines}
        <div class="martTotal">Total dibayar <b>${rupiah(total)}</b></div>
        <p>Sisa saldo ${rupiah(account.data.balance)}${account.saved ? '' : ' • Hanya tersimpan di sesi ini'}</p>
        <footer><button class="yellow" id="martDone">Selesai</button></footer></section>`,
      )
      $('.martHead').prepend(icon(CircleCheck))
      $('#martDone').onclick = close
      $('dialog').scrollTop = 0
    }
  }
  function clear() {
    for (const key of Object.keys(cart)) delete cart[key]
  }
  draw()
  $('dialog').scrollTop = 0
}
