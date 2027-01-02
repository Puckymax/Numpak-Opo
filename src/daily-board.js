import {
  createElement,
  Bike,
  BusFront,
  TrainFront,
  Motorbike,
  Package,
  Flame,
  Shovel,
  Truck,
  Gift,
  Check,
  Trophy,
  ArrowLeft,
} from 'lucide'
import { available, complete, dayMs, goals, professions, reward, soloDay, streakPay } from './daily.mjs'
import { rupiah } from './economy.mjs'

const icon = (shape) => createElement(shape, { 'aria-hidden': 'true' }).outerHTML
const symbols = {
  becak: Bike,
  bst: BusFront,
  rail: TrainFront,
  ojek: Motorbike,
  courier: Package,
  fire: Flame,
  operator: Shovel,
  freight: Truck,
}
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const skyline = `<svg class="soloDawn" aria-hidden="true" viewBox="0 0 260 125">
  <circle cx="165" cy="78" r="65" fill="#ffe18c" opacity=".14"/>
  <circle cx="165" cy="78" r="53" fill="#ffcf45"/>
  <path fill="#ffab41" d="M112 78H218a53 53 0 0 1-106 0"/>
  <path stroke="#ffe9a0" stroke-width="3" d="M106 77h120m-120 9h115m-111 9h106"/>
  <path fill="#20747b" d="M0 123 68 71 85 81 142 46 207 88 230 63 260 82V125H0Z"/>
  <path fill="#115363" d="M0 124 46 101 63 103 129 74 200 101 260 75V125H0Z"/>
  <g fill="#102e40"><path d="M0 125 57 109H103V102H130V107H200V92H227V104H260V125Z"/>
    <path d="M25 110Q61 103 73 84H88Q99 103 136 110ZM49 98Q72 91 80 73Q88 91 111 98Z"/>
    <path d="M145 108V62L140 57H175L170 62V108ZM138 55Q155 47 157 23Q160 47 177 55ZM220 107V88L213 86 229 70 245 86 238 88V107Z"/>
    <path stroke="#102e40" stroke-width="2" d="M157 23V17M35 108V119M122 108V120M230 81V66"/>
  </g>
  <g fill="#ffcf58"><path d="M146 67H169V69H146ZM146 85H169V87H146ZM146 101H169V103H146Z"/>
    <path d="M150 72h3v7h-3zm6 0h3v7h-3zm6 0h3v7h-3zm-12 18h3v6h-3zm6 0h3v6h-3zm6 0h3v6h-3zM62 111h8v4h-8zm15 0h8v4h-8zm15 0h8v4h-8zm132-22h10v5h-10z"/>
  </g>
  <path fill="none" stroke="#fff0c3" stroke-width="2" d="M65 37q6-2 10 3q3-6 10-7M91 51q5-2 8 2q3-5 8-5M210 27q6-2 9 3q4-6 10-6"/>
</svg>`

export function dailyButton(d) {
  const due = available(d)
  return `<button id="jobDaily">${icon(Gift)}<span>Misi harian<small>${due ? 'Klaim ' + rupiah(due) : complete(d) ? 'Target tercapai' : d.kinds.length + ' dari 8 profesi'}</small></span></button>`
}
const bar = (label, value, max, format) =>
  `<div class="dayGoal"><span>${label}</span><strong>${format(value)} / ${format(max)}</strong><progress aria-label="${label}" value="${Math.min(value, max)}" max="${max}"></progress></div>`

export function dailyBoard({ account, show, back, open, updateWallet, active }) {
  const $ = (selector) => document.querySelector(selector)
  function render(received = 0) {
    account.refresh()
    updateWallet()
    const d = account.daily,
      done = complete(d),
      due = available(d)
    const extra = streakPay(d.streak + Number(!done))
    const carried = Math.max(0, d.past - d.paid)
    const subtitle = done ? 'Target tercapai' : d.streak ? 'Pertahankan rekor harian' : 'Mulai hari pertama'
    const tiles = Object.entries(professions)
      .map(([key, label]) => {
        const checked = d.kinds.includes(key)
        return `<button data-profession="${key}" class="${checked ? 'earned' : ''}" ${active ? 'disabled' : ''} aria-label="${label}${checked ? ', selesai' : ''}">
       ${icon(symbols[key])}<span>${label}</span>${checked ? '<i>' + icon(Check) + '</i>' : ''}
      </button>`
      })
      .join('')
    show(
      'Misi harian',
      `<section class="dayBoard">
      <div class="dayHero">${skyline}
        <small>SOLO &nbsp; / &nbsp; ${dateFormat.format(d.day * dayMs)}</small>
        <strong>${done || d.streak ? (d.streak === 1 ? 'Hari pertama' : d.streak + ' hari beruntun') : 'Tantangan Solo'}</strong>
        <span>${icon(Trophy)} ${subtitle}</span>
      </div>
      <div class="dayGoals">
        ${bar('Jenis pekerjaan', d.kinds.length, goals.kinds, String)}
        ${bar('Penghasilan', d.income, goals.income, rupiah)}
      </div>
      <div class="dayPrize">${done ? 'Bonus tercapai' : 'Penuhi kedua target'} <b>${rupiah(goals.completion)}${extra ? ' + ' + rupiah(extra) + ' beruntun' : ''}</b></div>
      <p>${active ? 'Selesaikan perjalanan becak sebelum beralih profesi.' : 'Pilih pekerjaan. Bonus ' + rupiah(goals.perKind) + ' per profesi setiap hari.'}</p>
      <div class="dayGrid">${tiles}</div>
      <div class="dayTotal" role="status"><span>${received ? 'Masuk ke dompet <b>+' + rupiah(received) + '</b>' : carried ? 'Termasuk ' + rupiah(carried) + ' dari hari sebelumnya' : 'Bonus hari ini <b>' + rupiah(reward(d)) + '</b>'}</span><span>Saldo <strong>${rupiah(account.data.balance)}</strong></span></div>
      <footer><button id="dayBack">${icon(ArrowLeft)} Kembali</button>
        <button id="dayClaim" class="yellow" ${due ? '' : 'disabled'}>${icon(due ? Gift : Check)} ${due ? 'Klaim ' + rupiah(due) : received || d.kinds.length ? 'Sudah diklaim' : 'Belum ada bonus'}</button>
      </footer>
      ${account.saved ? '' : '<p class="dayWarn">Penyimpanan tidak tersedia. Progres baru hanya berlaku selama sesi ini.</p>'}
      ${soloDay() < d.day ? '<p class="dayWarn">Tanggal perangkat mundur. Misi dijeda sampai tanggal tersimpan.</p>' : ''}
      <details><summary>Ganti hari pukul 00.00 WIB · Aturan bonus</summary>
      <p>Upah dan tip menambah penghasilan. Pekerjaan yang sama tetap menghasilkan uang. Pembatalan dan klaim bonus tidak dihitung.</p>
      <p>Capai kedua target setiap hari. Sejak hari kedua, bonus beruntun naik Rp5.000 per hari hingga Rp30.000. Jika satu hari terlewat, hitungan dimulai lagi. Hadiah yang belum diambil tetap bisa diklaim.</p></details>
    </section>`,
    )
    $('#dayBack').onclick = back
    $('#dayClaim').onclick = () => render(account.claimDaily())
    if (!active)
      document
        .querySelectorAll('[data-profession]')
        .forEach((tile) => (tile.onclick = open[tile.dataset.profession]))
  }
  render()
}
