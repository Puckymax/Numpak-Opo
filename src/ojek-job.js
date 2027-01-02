import { rupiah } from './economy.mjs'

const scooter = `<svg viewBox="0 0 200 105" aria-hidden="true">
  <circle cx="119" cy="69" r="64" fill="#ffcf45"/>
  <path fill="#148579" d="M0 98V76H26V55H32V43H37V55H44V72H76V63H92V42H122V37Q154 35 168 15Q175 30 198 34H180V50H200V105H0Z"/>
  <path fill="#122c33" d="M0 97H200V105H0Z"/>
  <g stroke-linejoin="round" stroke-linecap="round">
    <g fill="#9dbabc" stroke="#102333" stroke-width="10"><circle cx="53" cy="80" r="16"/><circle cx="152" cy="80" r="16"/></g>
    <path d="M53 80H83L93 72M152 80L128 34H116" fill="none" stroke="#223142" stroke-width="7"/>
    <path fill="#27cea0" stroke="#102333" stroke-width="3" d="M27 72Q32 46 60 46H90L98 68H117Q129 60 123 41L135 33L153 55Q135 52 129 78H91L74 70Z"/>
    <path d="M41 47Q56 39 83 44L96 53H51Z" fill="#102333"/>
    <path d="M45 59H75L83 64M149 64Q160 62 168 74" stroke="#ffeec4" stroke-width="4" fill="none"/>
    <path fill="#0f2a32" d="M120 40V28H143L145 41Z"/>
    <path fill="#fff4ca" d="M134 31H142L143 38H134Z"/>
    <path stroke="#122332" stroke-width="3" fill="#fff1d1" d="M58 41Q46 21 67 15Q87 13 86 39Z"/>
    <path fill="#183243" d="M68 23H86L87 33H70Z"/>
  </g></svg>`

const route = (job) => `${job.from} <b>→</b> ${job.end}`

export function ojekBoard({ ride, bikeName, dialog, close, begin, cancel, back }) {
  const $ = (selector) => document.querySelector(selector)
  function show(title, body) {
    dialog(title, `<section class="jobs ojek">${body}</section>`)
    $('dialog').scrollTop = 0
  }
  function list() {
    show(
      'Ojek online',
      `<div class="walletCard"><small>SLAMET RIYADI</small>
      <strong>${ride.jobs.length} order</strong><span>${bikeName()} · Solo</span>${scooter}</div>
      <p>Pilih order untuk berangkat. Jemput di tanda toska, lalu antar ke tanda kuning. Berhenti dalam jarak 8 m dan tekan B atau ketuk kartu perjalanan.</p>
      <div class="offers">${ride.jobs
        .map(
          (job) => `<button class="offer" data-order="${job.id}">
        <span>${route(job)}<small>${job.passenger} · ${job.meters} m</small></span>
        <span>${rupiah(job.price)}<small>Ambil ›</small></span></button>`,
        )
        .join('')}</div>
      <p>Tarif tetap. Tip hingga Rp2.000 untuk perjalanan nyaman dan langsung.</p>
      <button id="orderBack" class="shiftAction">Semua pekerjaan</button>`,
    )
    $('#orderBack').onclick = back
    for (const b of document.querySelectorAll('[data-order]'))
      b.onclick = () => begin(ride.jobs[+b.dataset.order])
  }
  function status(confirm = false) {
    const job = ride.current
    const action = ride.onboard ? 'Antar ke ' + job.end : 'Jemput di ' + job.from
    show(
      confirm ? 'Batalkan order?' : 'Ojek online',
      `<div class="walletCard">
        <small>${ride.onboard ? '02 / ANTAR' : '01 / JEMPUT'}</small>
        <strong>${job.passenger}</strong><span>${rupiah(job.price)} · ${job.meters} m</span>${scooter}</div>
        <h3 class="cabLabel">${route(job)}</h3>
        <p>${confirm ? 'Penumpang akan meninggalkan order. Kamu tidak menerima bayaran.' : action + '. Berhenti dalam jarak 8 m, lalu tekan B atau ketuk kartu perjalanan. Selesaikan atau batalkan order sebelum berganti moda.'}</p>
        <div class="jobLinks"><button class="yellow" id="resumeOrder">${confirm ? 'Kembali' : 'Lanjut'}</button>
        <button id="cancelOrder">${confirm ? 'Ya, batalkan' : 'Batalkan order'}</button></div>
        <details><summary>Penilaian dan tip</summary><p>Mulai 5 bintang saat penumpang naik. Benturan mulai 2 m/s dan memutar lebih dari 35% mengurangi nilai. Tip Rp2.000 untuk 5 bintang, Rp1.000 untuk 4. Waktu tunggu bebas.</p></details>`,
    )
    $('#resumeOrder').onclick = confirm ? () => status() : close
    $('#cancelOrder').onclick = confirm ? cancel : () => status(true)
  }
  return { list, status }
}
