import { railContracts, railPay } from './rail-duty.mjs'
import { rupiah } from './economy.mjs'
import { clockText } from './shift.mjs'

const $ = (selector) => document.querySelector(selector)
const badge = '<span class="lineNumber">KA</span>'
const trainArt = `<svg viewBox="0 0 200 112" aria-hidden="true" class="coachArt">
  <circle cx="130" cy="67" r="59" fill="#ffb33b"/>
  <path fill="#ae4930" d="M0 89 77 46 97 60 136 35 200 72V112H0Z"/>
  <path fill="#192238" d="M0 98 178 87 200 112H0Z"/>
  <path fill="#0d1724" d="M11 72 193 86 176 106 14 89Z"/>
  <path fill="#b5c9d4" d="M7 52 122 15 131 96 7 81Z"/>
  <path fill="#f6f1e4" d="M119 17Q151 4 182 17L194 82 188 96 130 97Z"/>
  <path fill="#19273b" d="M122 21 181 20 188 56 126 58ZM11 56 109 27 112 57 11 66Z"/>
  <path fill="#396180" d="M128 26 150 25 153 52 132 53ZM155 25 177 25 183 51 159 52Z"/>
  <path stroke="#bcccd8" stroke-width="4" d="M89 32 92 61M68 38 70 61M51 41 52 63M36 47 37 65M24 51 25 66"/>
  <path fill="#df3f26" d="M7 72 128 68 194 63V86L130 93 7 78Z"/>
  <path fill="#ffaf24" d="M7 69 128 61 190 59 192 63 128 68 7 72Z"/>
  <path fill="#182535" d="M132 72 191 69 192 82 134 86ZM101 62H115L117 93 104 91Z"/>
  <path fill="#fff4cc" d="M136 75H148V81H136ZM176 73H188V79H176Z"/>
  <path fill="#343f51" d="M127 93 195 87 191 99 133 105Z"/>
</svg>`

export function railJob({ line, trips, dialog, close, start, leave, history }) {
  function show(title, html) {
    dialog(title, '<section class="bstJob railJob">' + html + '</section>')
    $('dialog').scrollTop = 0
  }
  function overview(code = 'city') {
    const duty = line.duty
    if (duty) code = duty.code
    const c = railContracts[code]
    const stops = line.plans[c.route]
    const points = c.round ? [...stops, ...stops.slice(0, -1).reverse()] : stops
    const km = ((Math.abs(stops.at(-1).s - stops[0].s) * (c.round ? 2 : 1)) / 1000)
      .toFixed(2)
      .replace('.', ',')
    const pay = railPay(code, duty?.seconds, duty?.emergency)
    const busy = !duty && !!trips.current
    const pick = (key, label, selected) =>
      `<button data-contract="${key}" aria-pressed="${selected}">${label}</button>`
    const choices = [
      ['city', 'Lintas kota'],
      ['out', 'Ke Wonogiri'],
      ['back', 'Ke Purwosari'],
    ]
    const stat = (label, value) => `<div>${label}<strong>${value}</strong></div>`
    show(
      duty ? 'Dinas berlangsung' : 'Dinas masinis',
      `
      <div class="shiftRoute">
        <div class="shiftHero">
          <div>${badge} BATARA KRESNA</div>
          <strong>${c.title}</strong>
          <span>${km} km · ${c.round ? 'Pulang pergi' : 'Sekali jalan'}</span>
          ${trainArt}
        </div>
        ${
          duty
            ? ''
            : `<div class="route dutyRoutes">
          ${choices.map(([key, label]) => pick(key, label, key === c.route)).join('')}
        </div>`
        }
        <div class="dutyStops">${points.map((s, i) => `<span class="${duty && i <= duty.arrivals ? 'passed' : ''}">${s.name}</span>`).join('')}</div>
        <div class="shiftStats">
          ${stat(duty ? 'Perkiraan' : 'Maksimal', rupiah(pay.total))}
          ${stat('Target', clockText(c.deadline))}
          ${duty ? stat('Waktu', clockText(duty.seconds)) : stat('Ruas', c.legs)}
        </div>
      </div>
      <div class="shiftInfo">
        ${!duty && c.route !== 'city' ? `<div class="route dutyRoutes">${pick(c.route, 'Sekali jalan', !c.round)}${pick(c.route + 'PP', 'Pulang pergi', !!c.round)}</div>` : ''}
        ${duty ? `<p><b>★ ${pay.stars} / 5</b> · ${duty.arrivals} dari ${c.legs} ruas · ${duty.emergency} rem darurat</p>` : ''}
        <p>Tunggu penumpang naik. Tekan <b>K / Tutup pintu</b> di setiap stasiun, lalu tahan <b>W / Maju</b>. Kereta mengerem otomatis di peron.</p>
        ${c.round ? '<p>Balik arah setelah 12 detik. Gaji saat kembali ke asal.</p>' : ''}
        ${busy ? '<p class="shiftWarning">Selesaikan pekerjaan becak terlebih dahulu.</p>' : ''}
        <button id="dutyGo" class="yellow shiftAction" ${busy ? 'disabled' : ''}>${duty ? 'Lanjutkan dinas' : 'Mulai dari ' + stops[0].name}</button>
        ${duty ? '<button id="cancelDuty" class="shiftAction">Batalkan dinas</button>' : ''}
        <details><summary>Gaji dan penilaian</summary>
          <p>Gaji pokok ${rupiah(c.base)} ditambah Rp5.000 per ruas. Bonus tepat waktu ${rupiah(c.punctual)} dan kenyamanan hingga ${rupiah(c.comfort)}.</p>
          <p>Rem darurat mulai 4 m/s mengurangi satu bintang. Empat bintang memberi separuh bonus kenyamanan. Tiga atau kurang tanpa bonus kenyamanan. Gunakan S untuk rem biasa.</p>
          <p>Gaji masuk setelah penumpang turun di tujuan akhir. Dinas aktif tidak tersimpan saat halaman dimuat ulang.</p>
        </details>
      </div>`,
    )
    document
      .querySelectorAll('[data-contract]')
      .forEach((b) => (b.onclick = () => overview(b.dataset.contract)))
    $('#dutyGo').onclick = duty ? close : () => start(code)
    if (duty) $('#cancelDuty').onclick = confirmCancel
  }

  function confirmCancel() {
    show(
      'Batalkan dinas?',
      `<p>Kamu akan menjadi masinis bebas tanpa gaji untuk perjalanan ini. Saldo sebelumnya tetap utuh.</p>
      <div class="shiftActions"><button class="yellow" id="resumeDuty">Kembali</button><button id="endDuty">Batalkan dinas</button></div>`,
    )
    $('#resumeDuty').onclick = () => overview()
    $('#endDuty').onclick = () => {
      line.cancelDuty()
      close()
    }
  }

  function report(item) {
    const c = railContracts[item.code]
    const row = (name, value) => `<div>${name}<span>${rupiah(value)}</span></div>`
    show(
      'Dinas selesai',
      `<div class="bill"><section class="shiftResult">
      <div class="receiptLine">${badge} ${c.title}</div>
      <span class="stars" aria-label="${item.stars} bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
      <p>${c.legs} ruas · ${item.emergency} rem darurat<br>Waktu ${clockText(item.seconds)} · Target ${clockText(c.deadline)}</p></section>
      ${row('Gaji pokok', item.base)}
      ${row('Layanan peron', item.service)}
      ${row('Bonus tepat waktu', item.punctual)}
      ${row('Bonus kenyamanan', item.comfort)}
      <div class="income">Diterima<b>+${rupiah(item.total)}</b></div>
      ${row('Saldo dompet', trips.account.data.balance)}
      <p class="saveInfo">${trips.account.saved ? 'Progres tersimpan di browser ini' : 'Saldo hanya berlaku selama sesi ini.'}</p>
      <footer><button id="dutyHistory">Riwayat</button><button id="dutyExit" class="yellow">Turun di peron</button></footer></div>`,
    )
    $('#dutyHistory').onclick = () => history(() => report(item))
    $('#dutyExit').onclick = () => {
      close()
      leave()
    }
  }
  return { overview, report }
}
