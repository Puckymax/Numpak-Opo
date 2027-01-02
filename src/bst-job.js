import { rupiah } from './economy.mjs'
import { busStops, shiftDeadline } from './bus-sim.mjs'
import { shiftPay, clockText, shiftRates } from './shift.mjs'

const $ = (selector) => document.querySelector(selector)
const route = 'Sriwedari → Gladag'
const badge = '<span class="lineNumber">01</span>'
const maxIncome = shiftPay({
  passengers: 6,
  skipped: [],
  impacts: 0,
  hardBrakes: 0,
  seconds: 0,
  allowance: 0,
  deadline: shiftDeadline,
}).total

// Original vector portrait of the red and ivory low-floor bus in the game.
const coach = `<svg class="coachArt" viewBox="0 0 204 104" aria-hidden="true">
  <circle cx="131" cy="69" r="63" fill="#ffc53d"/>
  <path fill="#edf2eb" d="M9 79 17 37Q17 31 26 30L148 16Q179 14 188 25L196 85 147 95 9 84Z"/>
  <path fill="#a6bbc0" d="M9 79 17 37Q17 31 26 30L147 16 141 95 9 84Z"/>
  <path fill="#ce3228" d="M10 69 146 68 194 64 196 85 143 96 9 84Z"/>
  <path fill="#132533" d="M18 38 135 26 131 62 15 64ZM143 25Q158 21 185 26L191 59 139 62Z"/>
  <path fill="#2f5161" d="M142 37 186 34 189 57 139 60ZM19 41 133 31 130 59 16 61Z"/>
  <path stroke="#142635" stroke-width="3" d="M32 34 28 65M50 34 46 65M68 31 65 65M90 29 87 65M110 27 107 65"/>
  <path fill="#132533" d="M109 29 129 26 125 88 104 86ZM37 37 51 35 46 84 33 83Z"/>
  <path stroke="#7b9597" stroke-width="1.5" d="M119 31 115 86M44 40 40 82"/>
  <path fill="#cce8ea" opacity=".45" d="M151 37 163 36 147 59 139 60ZM168 36 172 35 156 59 152 59Z"/>
  <path stroke="#fac445" stroke-width="3" d="M153 30 176 29M15 73 32 73M51 74 100 75"/>
  <path fill="#192637" d="M139 84 196 77V84L141 91ZM11 80 138 89V95L10 85Z"/>
  <path fill="#ffedbe" d="M144 73 155 76 156 80 144 78ZM191 69 185 72 184 76 192 74Z"/>
  <path fill="#ffcd41" d="M163 84 176 82V86L163 88Z"/>
  <g fill="#9fb4bb" stroke="#101d29" stroke-width="5">
    <ellipse cx="25" cy="83" rx="5.5" ry="8"/><ellipse cx="91" cy="89" rx="8" ry="11"/>
  </g>
</svg>`

function progress(shift) {
  return busStops
    .map((stop, i) => {
      const visit = shift?.stops.find((s) => s.index === i)
      const state = shift?.skipped.includes(i) ? 'miss' : visit?.served ? 'done' : visit ? 'here' : ''
      return `<span class="${state}"><i>${state === 'done' ? '✓' : state === 'miss' ? '×' : i + 1}</i>${stop.name}</span>`
    })
    .join('')
}

export function bstJob({ bus, account, dialog, close, start, leave, history, hasFare }) {
  function show(title, html) {
    dialog(title, '<section class="bstJob">' + html + '</section>')
    $('dialog').scrollTop = 0
  }
  function overview() {
    const shift = bus.shift
    const title = shift ? 'Shift berlangsung' : 'Shift sopir BST'
    const pay = shift ? shiftPay(shift) : null
    const timer = shift
      ? clockText(shift.seconds) + ' / ' + clockText(shift.deadline + shift.allowance)
      : clockText(shiftDeadline)
    const income = shift ? pay.base + pay.tickets - pay.deduction : maxIncome
    show(
      title,
      `
      <div class="shiftRoute"><div class="shiftHero">
        <div>${badge} BATIK SOLO TRANS</div>
        <strong>${route}</strong>
        <span>${shift ? 'Waktu' : 'Target'} ${timer}${shift ? '' : ' · 5 halte'}</span>
        ${coach}
      </div>
      <div class="bstLine">${progress(shift)}</div>
      <div class="shiftStats">
       <div>${shift ? 'Sebelum bonus' : 'Maksimal'}<strong>${rupiah(Math.max(0, income))}</strong></div>
       <div>${shift ? 'Penumpang' : 'Gaji pokok'}<strong>${shift ? shift.passengers : rupiah(shiftRates.base)}</strong></div>
       <div>${shift ? 'Kenyamanan' : 'Saldo'}<strong>${shift ? '★ ' + pay.stars + ' / 5' : rupiah(account.data.balance)}</strong></div>
      </div></div>
      <div class="shiftInfo">
      ${
        shift
          ? `<p>${shift.hardBrakes} rem keras · ${shift.impacts} benturan · ${shift.skipped.length} halte terlewat<br>Tambahan waktu antrean ${clockText(shift.allowance)}</p>`
          : `<p>Rp2.500 per penumpang. Bonus rute lengkap tepat waktu Rp10.000 dan kenyamanan hingga Rp5.000.</p>`
      }
      <p>Tahan <b>W / Maju</b>. Bus mengikuti lajur dan berhenti otomatis. Tunggu penumpang turun di Gladag untuk menerima gaji.</p>
      ${!shift && hasFare() ? '<p class="shiftWarning">Selesaikan pekerjaan becak sebelum memulai shift.</p>' : ''}
      <button class="yellow shiftAction" id="shiftGo" ${!shift && hasFare() ? 'disabled' : ''}>${shift ? 'Lanjutkan shift' : 'Mulai shift dari Sriwedari'}</button>
      ${shift ? `<div class="shiftActions">${bus.canSkip ? `<button id="skipBus">Lewati ${bus.next.name}</button>` : ''}<button id="cancelShift">Batalkan shift</button></div>` : ''}
      <details><summary>Penilaian dan potongan</summary>
       <p>Halte terlewat mengurangi Rp5.000, satu bintang dan bonus tepat waktu. Benturan mengurangi Rp7.500 dan dua bintang. Rem keras mengurangi satu bintang. Lima bintang memberi Rp5.000, empat memberi Rp2.500. Saat kamu menahan Maju, target bertambah sesuai waktu yang hilang karena antrean.</p>
       <p>Shift aktif tidak tersimpan. Membatalkan shift mengembalikan mode bebas tanpa gaji.</p>
      </details></div>`,
    )
    $('#shiftGo').onclick = shift ? close : start
    if (shift) {
      $('#cancelShift').onclick = () => confirm(false)
      if ($('#skipBus')) $('#skipBus').onclick = () => confirm(true)
    }
  }
  function confirm(skip) {
    show(
      skip ? 'Lewati halte?' : 'Batalkan shift?',
      `
      <p>${skip ? 'Melewati ' + bus.next.name + ' mengurangi Rp5.000 dan satu bintang. Bonus ketepatan waktu hangus.' : 'Kamu akan kembali ke mode pengemudi bebas. Shift ini tidak dibayar dan saldo sebelumnya tetap utuh.'}</p>
      <div class="shiftActions"><button class="yellow" id="undoShift">Kembali</button><button id="confirmShift">${skip ? 'Lewati halte' : 'Batalkan shift'}</button></div>`,
    )
    $('#undoShift').onclick = overview
    $('#confirmShift').onclick = () => {
      if (skip) bus.skipStop()
      else bus.cancelShift()
      close()
    }
  }
  function report(item) {
    const detail = (name, value) => `<div>${name}<span>${value}</span></div>`
    show(
      'Shift selesai',
      `<div class="bill"><section class="shiftResult">
      <div class="receiptLine">${badge} ${route}</div>
      <span class="stars" aria-label="${item.stars} bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
      <p>${5 - item.skipped.length}/5 halte · ${item.hardBrakes} rem keras · ${item.impacts} benturan<br>
      Durasi ${clockText(item.seconds)} · Antrean ${clockText(item.allowance)}<br>
      Waktu bersih ${clockText(item.seconds - item.allowance)} · Target ${clockText(item.deadline)}</p></section>
      ${detail('Gaji pokok', rupiah(item.base))}
      ${detail(item.passengers + ' penumpang', rupiah(item.tickets))}
      ${detail('Bonus tepat waktu', rupiah(item.punctual))}
      ${detail('Bonus kenyamanan', rupiah(item.comfort))}
      ${detail('Potongan', (item.deduction ? '−' : '') + rupiah(item.deduction))}
      <div class="income">Diterima<b>+${rupiah(item.total)}</b></div>
      ${detail('Saldo dompet', rupiah(account.data.balance))}
      <p class="saveInfo">${account.saved ? 'Progres tersimpan di browser ini' : 'Penyimpanan tidak tersedia. Saldo hanya berlaku selama sesi ini.'}</p>
      <footer><button id="shiftHistory">Riwayat</button><button id="shiftExit" class="yellow">Turun di Gladag</button></footer>
      </div>`,
    )
    $('#shiftHistory').onclick = () => history(() => report(item))
    $('#shiftExit').onclick = () => {
      close()
      leave()
    }
  }
  return { overview, report }
}
