import { createElement, KeyRound, Store, CarFront, Check, Wallet, Gauge, Timer, BadgeCheck } from 'lucide'
import { catalog, prices, owns, starter } from './dealer.mjs'
import { rupiah } from './economy.mjs'

const $ = (s) => document.querySelector(s)
const icon = (node) => createElement(node, { 'aria-hidden': 'true' }).outerHTML
const tabs = [
  ['free', 'Mode bebas', CarFront],
  ['personal', 'Garasi pribadi', KeyRound],
  ['dealer', 'Dealer', Store],
]
const categories = [
  'Mobil sport',
  'Skuter',
  'Supersport',
  'Kayuh',
  'Papan luncur',
  'Alat berat',
  'Pemadam',
  'Tangki air',
  'Modifikasi',
  'Roda tiga',
  'Angkutan boks',
  'Angkutan bak',
  'Bebek · 4 gigi',
  'Merapi 125 · 6 gigi',
]
const credits =
  '<p class="credit">Sport GT · Car Concept © 2024 Darmstadt Graphics Group GmbH / Eric Chadwick · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener">Model asli</a> · Mesh dan material disesuaikan.</p>'

export function showroom({ account, fleet, dialog, photos, current, drive, preview, updateWallet }) {
  let page, index
  const sale = document.createElement('dialog')
  sale.id = 'sale'
  sale.setAttribute('aria-labelledby', 'saleTitle')
  sale.onclose = () => { if (!sale.open) sale.remove() }
  const warn = () =>
    account.saved
      ? ''
      : '<p class="lotWarn">Penyimpanan tidak tersedia. Perubahan hanya berlaku selama sesi ini.</p>'
  const balance = () => icon(Wallet) + rupiah(account.data.balance)
  function board(tab) {
    account.refresh()
    updateWallet()
    const g = account.garage
    page = tab ?? (g.active === null ? 'free' : 'personal')
    const free = page === 'free',
      dealer = page === 'dealer'
    const list = free ? fleet.map((_, i) => i) : dealer ? catalog : [starter, ...g.bought]
    const nav = tabs
      .map(
        ([key, label, node]) =>
          `<button data-lot="${key}" aria-pressed="${key === page}">${icon(node)}${label}</button>`,
      )
      .join('')
    const cards = list
      .map((i) => {
        const owned = owns(g, i)
        const selected = free ? current() === i && g.active === null : i === g.active
        const sub = free
          ? fleet[i][1] + ' km/jam'
          : dealer
            ? owned
              ? 'Sudah dimiliki'
              : rupiah(prices[i])
            : selected
              ? 'Sedang dipakai'
              : 'Pakai di karier'
        return `<button data-car="${i}" class="${selected ? 'selected' : ''} ${owned && !free ? 'mine' : ''}">
        ${!free && owned ? icon(Check) : ''}<img alt="" src="${photos()[i]}"><b>${fleet[i][0]}</b><small>${sub}</small></button>`
      })
      .join('')
    const help = free
      ? 'Pilih kendaraan untuk bermain bebas.'
      : dealer
        ? 'Pilih kendaraan untuk melihat detail 360°.'
        : 'Pilih kendaraan untuk bermain dalam mode karier.'
    dialog(
      'Garasi',
      `<section class="lot">
      <div class="lotTabs">${nav}</div>
      <div class="lotHead"><strong>${balance()}</strong><small>${g.bought.length + 1} / ${fleet.length} dimiliki</small></div>
      <p>${help}</p>${warn()}
      <div class="grid">${cards}
      ${!free && !dealer && list.length < fleet.length ? '<button id="visitLot">' + icon(Store) + 'Ke dealer<small>Tambah kendaraan</small></button>' : ''}</div>
      ${!free && !dealer ? '<p>Sepeda sudah tersedia sejak awal. Kendaraan dinas dipinjamkan selama bekerja.</p>' : ''}
      ${credits}</section>`,
    )
    $('dialog').scrollTop = 0
    const gallery = document.createElement('button')
    gallery.id = 'inspect'
    gallery.textContent = 'Lihat 360°'
    gallery.className = 'yellow'
    gallery.onclick = () =>
      preview(
        dealer ? (catalog.find((i) => !owns(g, i)) ?? current()) : free ? current() : (g.active ?? starter),
        page,
      )
    $('.heading h2').after(gallery)
    document.querySelectorAll('[data-lot]').forEach((b) => (b.onclick = () => board(b.dataset.lot)))
    if ($('#visitLot')) $('#visitLot').onclick = () => board('dealer')
    document.querySelectorAll('[data-car]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.car)
          if (dealer) preview(i, page)
          else drive(i, !free)
        }),
    )
  }
  function detail(i, purchased = false) {
    index = i
    const price = prices[i],
      owned = owns(account.garage, i),
      missing = price - account.data.balance
    const [, speed, acc] = fleet[i]
    $('#lotWallet').innerHTML = balance()
    $('#lotSpecs').innerHTML =
      `<div>${icon(Gauge)}${speed} km/jam</div><div>${icon(Timer)}${acc.toLocaleString('id-ID')} m/s²</div><b>${owned ? icon(BadgeCheck) + (purchased ? 'Pembelian berhasil' : 'Sudah dimiliki') : rupiah(price)}</b>`
    $('#count').textContent = 'DEALER  /  ' + categories[i].toUpperCase()
    $('#choose').disabled = !owned && missing > 0
    $('#choose').textContent = owned
      ? 'Pakai di karier'
      : missing > 0
        ? 'Kurang ' + rupiah(missing)
        : 'Beli kendaraan'
    $('#lotNote').textContent = account.saved
      ? purchased
        ? fleet[i][0] + ' masuk garasi pribadi'
        : 'Seret untuk memutar'
      : 'Progres hanya untuk sesi ini'
  }
  function confirm() {
    const i = index
    account.refresh()
    updateWallet()
    detail(i)
    if (owns(account.garage, i)) return drive(i, true)
    if (account.data.balance < prices[i]) return
    sale.innerHTML = `<h3 id="saleTitle">Beli ${fleet[i][0]}?</h3>
      <p>Kendaraan akan masuk ke garasi pribadi.</p>
      <div>Saldo sekarang <b>${rupiah(account.data.balance)}</b></div>
      <div>Harga <b>−${rupiah(prices[i])}</b></div>
      <div>Sisa saldo <b>${rupiah(account.data.balance - prices[i])}</b></div>${warn()}
      <footer><button id="cancelSale" autofocus>Batal</button><button id="buy" class="yellow">Ya, beli</button></footer>`
    sale.querySelector('#cancelSale').onclick = () => sale.close()
    sale.querySelector('#buy').onclick = () => {
      if (!sale.open) return
      sale.close()
      const result = account.purchase(i)
      updateWallet()
      detail(i, result === 'bought')
    }
    document.body.append(sale)
    sale.showModal()
  }
  function refresh() {
    if ($('#studio').classList.contains('selling')) {
      if (sale.open) sale.close()
      detail(index)
    } else if ($('dialog').open && $('.lot')) board(page)
  }
  return { board, detail, confirm, refresh, sale }
}
