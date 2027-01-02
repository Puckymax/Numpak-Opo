import { rupiah } from './economy.mjs'

// Drawn locally so the job board works in the standalone HTML.
const parcels = `<svg viewBox="0 0 200 100" aria-hidden="true">
 <circle cx="123" cy="67" r="62" fill="#fa793d"/>
 <g fill="none" stroke="#ffcf75" stroke-linecap="round" stroke-width="3">
  <path d="M34 45H76M14 58H62M43 71H86M22 45H24"/>
 </g>
 <path d="M0 92H200V100H0" fill="#1e2534"/>
 <g stroke="#242132" stroke-width="3" stroke-linejoin="round">
  <path fill="#c15a2b" d="M77 37L147 40V93L77 84Z"/>
  <path fill="#ffb651" d="M77 37L106 16L172 23L147 47Z"/>
  <path fill="#ffd78b" d="M147 47L172 23V72L147 93Z"/>
 </g>
 <path d="M106 43L132 19L149 21L123 45V58L106 56Z" fill="#ffefca"/>
 <path fill="#293044" d="M88 57L113 60L107 65L89 63L84 68L95 69L88 75L109 70L114 65L103 64L120 56L89 52Z"/>
 <path d="M153 59L166 47V63L153 75Z" fill="#fff6d8"/>
 <path stroke="#343241" stroke-width="2" d="M156 60V69M159 57V66M163 54V63"/>
</svg>`

const terms = `<details><summary>Tarif dan kondisi paket</summary><p>Rp5.000 + Rp500 per 50 m, dibulatkan ke atas. Bonus Rp2.000 per paket utuh. Benturan mulai 2 m/s mengurangi kondisi paket di boks sebesar 20 poin, maksimal sekali tiap 2 detik. Bonus mengikuti kondisi saat diserahkan. Bayaran masuk setelah alamat terakhir.</p></details>`

export function courierBoard({ ride, bikeName, dialog, close, begin, cancel, back, account, history }) {
  const $ = (s) => document.querySelector(s)
  function show(title, body) {
    dialog(title, `<section class="jobs courier">${body}</section>`)
    $('dialog').scrollTop = 0
  }
  function banner(title, sub) {
    return `<div class="walletCard"><small>KILAT SOLO</small><strong>${title}</strong><span>${sub}</span>${parcels}</div>`
  }
  function list() {
    show(
      'Kurir paket',
      `${banner('Pilih rute', bikeName() + ' · Solo')}
      <p>Ambil semua paket di satu toko. Antar sesuai urutan untuk menerima tarif dan bonus kondisi.</p>
      <div class="offers">${ride.jobs
        .map(
          (job) => `<button class="offer" data-route-id="${job.id}">
        <span>${job.from} <b>→</b> ${job.drops.at(-1).name}<small>${job.goods} · ${job.drops.length} paket · ${job.meters} m</small></span>
        <span><small>Hingga</small>${rupiah(job.maximum)} ›</span></button>`,
        )
        .join('')}</div>
        ${terms}<button id="courierBack" class="shiftAction">Semua pekerjaan</button>`,
    )
    $('#courierBack').onclick = back
    for (const b of document.querySelectorAll('[data-route-id]'))
      b.onclick = () => detail(ride.jobs[+b.dataset.routeId])
  }
  function detail(job) {
    const active = !!ride.current
    const done = ride.delivered
    const sub =
      active && ride.onboard
        ? 'Kondisi muatan ' + ride.condition + '%'
        : job.drops.length + ' paket · ' + job.meters + ' m'
    show(
      active ? 'Pengiriman aktif' : 'Detail rute',
      `${banner(job.goods, sub)}
      <ol class="manifest">${job.stops
        .map((stop, i) => {
          const past = i < ride.index
          const info = past ? (i ? done[i - 1] + '%' : 'Dimuat') : i ? stop.meters + ' m' : 'Ambil paket'
          return `<li class="${past ? 'done' : i === ride.index ? 'next' : ''}"><b>${past ? '✓' : i || 'A'}</b>${stop.name}<small>${info}</small></li>`
        })
        .join('')}</ol>
      <p>${active ? 'Ikuti garis di peta. Berhenti dalam jarak 8 m, lalu tekan B atau ketuk kartu perjalanan.' : 'Tarif ' + rupiah(job.base) + ' + bonus hingga ' + rupiah(job.maximum - job.base) + '. Berhenti di tiap penanda lalu tekan B atau ketuk kartu perjalanan.'}</p>
      <div class="jobLinks"><button id="routeBack">${active ? 'Batalkan' : 'Ganti rute'}</button>
      <button class="yellow" id="routeGo">${active ? 'Lanjut' : 'Mulai kirim'}</button></div>${terms}`,
    )
    $('#routeBack').onclick = active ? confirmCancel : list
    $('#routeGo').onclick = active ? close : () => begin(job)
  }
  function status() {
    detail(ride.current)
  }
  function confirmCancel() {
    show(
      'Batalkan pengiriman?',
      `<p>${ride.delivered.length} dari ${ride.current.drops.length} paket sudah diterima. Jika dibatalkan, seluruh rute ini tidak dibayar.</p>
    <div class="jobLinks"><button id="keepRoute" class="yellow">Kembali</button><button id="abortRoute">Ya, batalkan</button></div>`,
    )
    $('#keepRoute').onclick = status
    $('#abortRoute').onclick = cancel
  }
  function receipt(item) {
    const job = ride.jobs[item.job]
    show(
      'Pengiriman selesai',
      `<div class="bill">
      <span class="stars" aria-label="${item.stars} dari 5 bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
      <h3>${job.goods} dari ${job.from}</h3>
      <ol class="manifest">${job.drops.map((stop, i) => `<li class="done"><b>✓</b>${stop.name}<small>${item.conditions[i]}%</small></li>`).join('')}</ol>
      <div>Tarif · ${job.meters} m<span>${rupiah(item.base)}</span></div>
      <div>Bonus kondisi<span>${rupiah(item.bonus)}</span></div>
      <div class="income">Diterima<b>+${rupiah(item.total)}</b></div>
      <div>Saldo dompet<strong>${rupiah(account.data.balance)}</strong></div>
      <p class="saveInfo">${account.saved ? 'Progres tersimpan di browser ini' : 'Saldo baru hanya tersedia selama sesi ini.'}</p>
      <button id="routeHistory">Riwayat dompet</button>
      <footer><button id="freeRide">Jalan bebas</button><button id="nextRoute" class="yellow">Kirim lagi</button></footer></div>`,
    )
    $('#routeHistory').onclick = () => history(() => receipt(item))
    $('#freeRide').onclick = close
    $('#nextRoute').onclick = list
  }
  return { list, status, receipt }
}
