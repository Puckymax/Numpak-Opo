import { hauls, freightPay, loadTime, unloadTime, dynamics } from './freight.mjs'
import { rupiah } from './economy.mjs'
import { clockText } from './shift.mjs'

const $ = (s) => document.querySelector(s)
const badge = `<svg viewBox="0 0 220 108" aria-hidden="true">
 <circle cx="137" cy="72" r="68" fill="#ffc053"/>
 <path fill="#40717c" d="M0 99V74L35 51V74L71 51V83H181V69L206 54V74H220V108H0Z"/>
 <g stroke="#132737" stroke-width="3" stroke-linejoin="round">
 <path fill="#f4f1e3" d="M21 21H131V81H21Z"/>
 <path stroke="#a4bcc5" d="M32 25V70M43 25V70M54 25V70M65 25V70M76 25V70M87 25V70M98 25V70M109 25V70M120 25V70"/>
 <path fill="#0d9496" d="M134 35H170L189 59V83H134Z"/>
 <path fill="#bee8e3" d="M147 43H166L177 58H147Z"/>
 <path fill="#ffc322" d="M16 73H194V83H16Z"/>
 <path fill="#084855" d="M21 37H104L119 49L104 61H21Z"/>
 <path stroke="#ffbf31" stroke-width="6" fill="none" d="M35 49H80M73 42L81 49L73 56M90 42L98 49L90 56"/>
 <g fill="#b5c5c8" stroke-width="8"><circle cx="46" cy="84" r="11"/><circle cx="76" cy="84" r="11"/><circle cx="163" cy="84" r="11"/></g>
 </g><path stroke="#142737" stroke-width="6" d="M0 100H220"/></svg>`
const format = (m) => (m >= 1000 ? (m / 1000).toFixed(2).replace('.', ',') + ' km' : Math.ceil(m) + ' m')
const tons = (j) => String(j.tons).replace('.', ',') + ' t'
const truck = (j) => (j.truck === 10 ? 'Boks' : 'Bak')
const rates =
  '<details><summary>Upah dan kondisi barang</summary><p>Upah dasar ditambah Rp200 per persen kondisi dan Rp15.000 jika tepat waktu. Benturan mulai 2 m/dtk mengurangi 10 poin kondisi, mulai 7 m/dtk mengurangi 20 poin. Pembayaran setelah bongkar selesai.</p></details>'
export function freightBoard({ service, account, dialog, close, begin, back, cancel, history }) {
  function show(title, body) {
    dialog(title, `<section class="jobs freightJob">${body}</section>`)
    $('dialog').scrollTop = 0
  }
  function banner(main, sub) {
    return `<div class="walletCard"><small>SOLO KARGO</small><strong>${main}</strong><span>${sub}</span>${badge}</div>`
  }
  function list() {
    show(
      'Pengiriman barang',
      `${banner('Pilih rute', '5 kontrak truk')}
 <div class="offers">${hauls.map((j) => `<button class="offer" data-haul="${j.id}"><span>${j.from} → ${j.to}<small>${truck(j)} · ${j.goods} · ${tons(j)}</small></span><span><small>${format(j.meters)}</small>${rupiah(freightPay(j, 0, 0).total)} ›</span></button>`).join('')}</div>
 ${rates}<button class="shiftAction" id="haulBack">Semua pekerjaan</button>`,
    )
    $('#haulBack').onclick = back
    for (const b of document.querySelectorAll('[data-haul]')) b.onclick = () => detail(hauls[+b.dataset.haul])
  }
  function detail(j) {
    const c = service.current
    show(
      c ? 'Pengiriman aktif' : 'Surat jalan',
      `${banner(j.goods + ' · ' + tons(j), 'Truk ' + truck(j) + ' · ' + format(j.meters))}
 <h3 class="cabLabel">${j.from} → ${j.to}</h3>
 <ol class="manifest"><li><b>1</b>${j.truck === 10 ? 'Muat di gudang' : 'Muat via excavator'}<small>B · ${loadTime} dtk</small></li>
 <li><b>2</b>Gas dan rem<small>W / S</small></li>
 <li><b>3</b>Berhenti dan bongkar<small>B · ${unloadTime} dtk</small></li></ol>
 <p>Kemudi mengikuti jalan. Geser dengan A/D atau tombol arah. Rem saat petunjuk muncul agar muatan aman. Berhenti dalam 6 m terakhir.</p>
 <p class="freightTerms">${c ? format(j.meters - c.meters) + ' tersisa · Kondisi ' + (100 - c.damage) + '% · ' + clockText(c.time) : 'Dasar ' + rupiah(j.base)} · Target ${clockText(j.limit)}</p>
 <div class="jobLinks"><button id="haulReturn">${c ? 'Batalkan' : 'Kembali'}</button><button class="yellow" id="haulGo">${c ? 'Lanjut' : 'Ke gudang'}</button></div>${rates}`,
    )
    $('#haulGo').onclick = c ? close : () => begin(j)
    $('#haulReturn').onclick = c ? ask : list
  }
  function status() {
    detail(service.current.job)
  }
  function ask() {
    show(
      'Batalkan pengiriman?',
      `<p>Barang dikembalikan ke gudang. Pengiriman ini tidak dibayar. Saldo sebelumnya tetap tersimpan.</p><div class="jobLinks"><button class="yellow" id="haulKeep">Kembali</button><button id="haulCancel">Ya, batalkan</button></div>`,
    )
    $('#haulKeep').onclick = status
    $('#haulCancel').onclick = cancel
  }
  function receipt(r) {
    const j = hauls[r.job]
    show(
      'Barang diterima',
      `<div class="bill">
 <span class="stars" aria-label="${r.stars} dari 5 bintang">${'★'.repeat(r.stars)}<span>${'★'.repeat(5 - r.stars)}</span></span>
 <h3>${j.from} → ${j.to}</h3>
 <p>${j.goods} · ${tons(j)} · ${clockText(r.seconds)} / ${clockText(j.limit)}</p>
 <div>Upah dasar<span>${rupiah(r.base)}</span></div>
 <div>Kondisi ${r.condition}%<span>${rupiah(r.care)}</span></div>
 <div>Bonus waktu<span>${rupiah(r.timely)}</span></div>
 <div class="income">Diterima<b>+${rupiah(r.total)}</b></div>
 <div>Saldo dompet<strong>${rupiah(account.data.balance)}</strong></div>
 <p class="saveInfo">${account.saved ? 'Progres tersimpan di browser ini' : 'Saldo baru hanya berlaku selama sesi ini.'}</p>
 <button id="haulHistory">Riwayat dompet</button>
 <footer><button id="haulFree">Jalan bebas</button><button class="yellow" id="haulMore">Rute lain</button></footer></div>`,
    )
    $('#haulHistory').onclick = () => history(() => receipt(r))
    $('#haulFree').onclick = close
    $('#haulMore').onclick = list
  }
  return { list, status, receipt }
}

export function freightHud(c, write) {
  const { phase, job, speed, meters, elapsed } = c
  const left = job.meters - meters
  const ready = phase === 'pickup' || (phase === 'drive' && left <= 6 && speed < 0.15)
  const brake = left <= speed ** 2 / (2 * dynamics(job.tons).brake) + speed * 0.48 + 4
  const hint =
    phase === 'pickup'
      ? 'B · Muat barang'
      : phase === 'loading'
        ? 'Memuat · ' + Math.floor((elapsed / loadTime) * 100) + '%'
        : phase === 'unloading'
          ? 'Bongkar · ' + Math.floor((elapsed / unloadTime) * 100) + '%'
          : ready
            ? 'B · Bongkar barang'
            : brake
              ? 'Rem sekarang · S / ▼'
              : speed < 0.1
                ? 'Tahan W / ▲ untuk maju'
                : 'Kemudi dibantu · S / ▼ rem'
  write(
    '#fare strong',
    phase === 'pickup' || phase === 'loading' ? 'Gudang ' + job.from : job.to + ' · ' + format(left),
  )
  write('#fare span', job.goods + ' · ' + (100 - c.damage) + '% · ' + clockText(c.time))
  $('#fare').classList.toggle('late', c.time > job.limit)
  $('#fare').style.setProperty('--delivery', (100 * meters) / job.meters + '%')
  write('#fare small', hint)
  $('#fare').classList.toggle('ready', ready)
  $('#fare').classList.toggle('braking', phase === 'drive' && brake && !ready)
}
