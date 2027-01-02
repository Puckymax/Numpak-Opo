import { menu } from './warung.mjs'
import { rupiah } from './economy.mjs'
import { createElement, Soup, CupSoda, CookingPot, Wheat, Check } from 'lucide'

export function orderMeal(account, dialog, close, updateWallet) {
  const $ = (id) => document.querySelector(id)
  const icon = (Item) => createElement(Item, { 'aria-hidden': 'true' })
  function show(body) {
    updateWallet()
    dialog(
      'Warung Sari',
      `<section class="dishes">
   <div class="dishHead"><span>NGARSOPURO</span><span>Saldo &nbsp; <b>${rupiah(account.data.balance)}</b></span></div>
   ${body}</section>`,
    )
  }
  function list() {
    account.refresh()
    show(
      menu
        .map(
          ({ name, detail, price }, id) =>
            `<button data-dish="${id}"><span>${name}<small>${detail}</small></span><b>${rupiah(price)}</b></button>`,
        )
        .join('') +
        (account.data.balance < menu[3].price
          ? '<p>Ambil pekerjaan lewat menu Kerja untuk mengisi saldo.</p>'
          : ''),
    )
    for (const [id, item] of [CookingPot, Soup, Wheat, CupSoda].entries()) {
      const button = $('[data-dish="' + id + '"]')
      button.prepend(icon(item))
      button.onclick = () => confirm(id)
    }
  }
  function confirm(id) {
    account.refresh()
    const { name, detail, price } = menu[id]
    const count = account.data.meals?.reduce((sum, n) => sum + n, 0) ?? 0
    const rest = account.data.balance - price
    show(`<article><strong>${name}</strong>${detail}<p>1 porsi &nbsp; · &nbsp; ${rupiah(price)}</p>
   ${rest < 0 ? 'Saldo kurang ' + rupiah(-rest) : 'Sisa setelah bayar &nbsp; ' + rupiah(rest)}</article>
   <footer><button id="dishBack">Kembali</button><button id="payMeal" class="yellow" ${rest < 0 ? 'disabled' : ''}>Bayar ${rupiah(price)}</button></footer>`)
    $('#dishBack').onclick = list
    $('#payMeal').onclick = () => {
      $('#payMeal').disabled = true
      const result = account.buyMeal(id, count)
      if (result !== 'bought') {
        show(
          '<p>Saldo atau pesanan berubah. Pembayaran dibatalkan.</p><button id="dishBack">Lihat menu</button>',
        )
        $('#dishBack').onclick = list
        return
      }
      show(`<article><strong>Selamat menikmati!</strong>${name} · ${rupiah(price)}<p>${account.saved ? 'Sudah dibayar' : 'Sudah dibayar • Hanya tersimpan di sesi ini'}</p></article>
     <footer><button id="dishBack">Pesan lagi</button><button class="yellow" id="mealDone">Selesai</button></footer>`)
      $('.dishes article').prepend(icon(Check))
      $('#dishBack').onclick = list
      $('#mealDone').onclick = close
    }
  }
  list()
}
