import { rupiah } from './economy.mjs'
import { calls, capacity, firePay } from './fire.mjs'
import { clockText } from './shift.mjs'

const engine = `<svg viewBox="0 0 212 106" aria-hidden="true">
 <circle cx="126" cy="72" r="66" fill="#ff9245"/>
 <path fill="#983432" d="M0 99V69H27V48L41 37L55 48V74H154V55H174V37H183V23H188V37H199V64H212V106H0Z"/>
 <path fill="#271f2a" d="M4 94H212V106H4Z"/>
 <g stroke="#261c2c" stroke-width="3" stroke-linejoin="round">
 <path d="M29 39H136V79H29ZM136 35H170L184 58V81H136Z" fill="#ef3d34"/>
 <path d="M146 43H166L175 59H146Z" fill="#bde7ec"/>
 <path d="M39 46H74V73H39ZM83 46H119V73H83Z" fill="#bac5cc"/>
 <path d="M43 54H70M43 61H70M43 68H70M87 54H115M87 61H115M87 68H115" stroke="#536779" stroke-width="2"/>
 <path d="M40 37V27H134V37M42 34H135M57 28V35M78 28V35M99 28V35M120 28V35" stroke="#feeed4" fill="none"/>
 <path d="M145 34V27H162V34" fill="#53d5ff"/>
 <path d="M25 78H188V85H25Z" fill="#ffd777"/>
 <path d="M126 49V73M143 69H182M34 72H28" stroke="#ffe18c" stroke-width="5"/>
 <g fill="#a1acba" stroke-width="8"><circle cx="56" cy="83" r="11"/><circle cx="90" cy="83" r="11"/><circle cx="159" cy="83" r="11"/></g>
 </g><path d="M153 20V10M165 21L171 13M142 21L136 13" stroke="#a2f4ff" stroke-width="3"/>
</svg>`
const rules = `<details><summary>Gaji dan penilaian</summary><p>Rp10.000 per warga di luar gaji pokok. Bonus Rp12.000 jika turun tepat waktu dan Rp6.000 jika semua warga dievakuasi paling lambat 60 detik setelah batas respons. Setiap bonus menambah satu bintang dari tiga bintang dasar. Pembayaran hanya setelah seluruh warga aman.</p></details>`
const $ = (selector) => document.querySelector(selector)

export function fireBoard({ fire, account, dialog, close, back, begin, cancel, history }) {
  function show(title, body) {
    dialog(title, `<section class="jobs fireJob">${body}</section>`)
    $('dialog').scrollTop = 0
  }
  function banner(title, sub) {
    return `<div class="walletCard"><small>DAMKAR SOLO</small><strong>${title}</strong><span>${sub}</span>${engine}</div>`
  }
  function list() {
    show(
      'Pemadam kebakaran',
      `${banner('Pos siaga', 'Jl. Slamet Riyadi')}
      <p>Pilih panggilan simulasi. Ikuti garis merah, berhenti di lingkaran lalu turun dengan X. Tekan H untuk sirene.</p>
      <div class="offers">${fire.jobs
        .map(
          (job) => `<button data-call="${job.id}" class="offer">
       <span>${job.name} · ${job.area}<small>${job.residents} warga · Respons ${clockText(job.deadline)}</small></span>
       <span><small>Hingga</small>${rupiah(firePay(job, 0, 0).total)} ›</span></button>`,
        )
        .join('')}</div>
      ${rules}<button id="fireBack" class="shiftAction">Semua pekerjaan</button>`,
    )
    $('#fireBack').onclick = back
    for (const b of document.querySelectorAll('[data-call]'))
      b.onclick = () => detail(fire.jobs[+b.dataset.call])
  }
  function detail(job) {
    const c = fire.current
    const line = c
      ? clockText(c.time) + ' · ' + c.saved + '/' + job.residents + ' aman'
      : job.residents + ' warga · ' + job.litres + ' L air'
    show(
      c ? 'Tugas damkar' : 'Panggilan darurat',
      `${banner(job.name, line)}
      <h3 class="cabLabel">${job.area} · Batas respons ${clockText(job.deadline)}</h3>
      <ol class="manifest">
        <li class="${!c || c.phase === 'drive' ? 'next' : 'done'}"><b>1</b>Berhenti dan turun<small>${c?.response != null ? clockText(c.response) : 'X · 8 m'}</small></li>
        <li class="${c?.phase === 'fire' ? 'next' : c?.phase === 'rescue' ? 'done' : ''}"><b>2</b>Padamkan api<small>${c ? Math.round((1 - c.left / job.litres) * 100) + '%' : 'Tahan B'}</small></li>
        <li class="${c?.phase === 'rescue' ? 'next' : ''}"><b>3</b>Evakuasi warga<small>X · 4 m</small></li>
      </ol>
      <p>Arah selang otomatis dalam jarak 18 m. Tahan B atau tombol Semprot. Jika tangki ${capacity} L kosong, dekati mobil dan tahan tombol yang sama untuk mengisi ulang. Setelah padam, dekati setiap warga dan tekan X atau ketuk Evakuasi.</p>
      <div class="jobLinks"><button id="fireReturn">${c ? 'Batalkan' : 'Kembali'}</button>
        <button id="fireGo" class="yellow">${c ? 'Lanjut' : 'Berangkat'}</button></div>${rules}`,
    )
    $('#fireGo').onclick = c ? close : () => begin(job)
    $('#fireReturn').onclick = c ? confirmCancel : list
  }
  function status() {
    detail(fire.current.job)
  }
  function confirmCancel() {
    show(
      'Batalkan tugas?',
      `<p>Jika dibatalkan, tugas berakhir tanpa gaji. Saldo sebelumnya tetap tersimpan.</p><div class="jobLinks">
      <button id="fireKeep" class="yellow">Kembali</button><button id="fireCancel">Ya, batalkan</button></div>`,
    )
    $('#fireKeep').onclick = status
    $('#fireCancel').onclick = cancel
  }
  function receipt(item) {
    const job = calls[item.job]
    show(
      'Semua warga aman',
      `<div class="bill">
      <span class="stars" aria-label="${item.stars} dari 5 bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
      <h3>${job.name} · ${job.area}</h3>
      <p>Respons ${clockText(item.response)} · Total ${clockText(item.seconds)}</p>
      <div>Gaji pokok<span>${rupiah(item.base)}</span></div>
      <div>Evakuasi ${item.saved} warga<span>${rupiah(item.rescue)}</span></div>
      <div>Bonus respons<span>${rupiah(item.rapid)}</span></div>
      <div>Bonus penyelesaian<span>${rupiah(item.swift)}</span></div>
      <div class="income">Diterima<b>+${rupiah(item.total)}</b></div>
      <div>Saldo dompet<strong>${rupiah(account.data.balance)}</strong></div>
      <p class="saveInfo">${account.saved ? 'Progres tersimpan di browser ini' : 'Saldo baru hanya berlaku selama sesi ini.'}</p>
      <button id="fireHistory">Riwayat dompet</button>
      <footer><button id="fireFree">Jalan bebas</button><button id="fireMore" class="yellow">Panggilan lain</button></footer></div>`,
    )
    $('#fireHistory').onclick = () => history(() => receipt(item))
    $('#fireFree').onclick = close
    $('#fireMore').onclick = list
  }
  return { list, status, receipt }
}

export function fireHud(c, target, blocked) {
  const { job, phase, water, time, left, saved, refilling } = c
  const drive = phase === 'drive',
    spray = phase === 'fire'
  const distance = Math.ceil(target.meters) + ' m'
  const ready = target.ready && !blocked
  const title = drive
    ? job.name + ' · ' + distance
    : spray
      ? 'Api ' + Math.ceil((left / job.litres) * 100) + '% · ' + Math.ceil(water) + ' L'
      : 'Warga · ' + distance
  const detail = drive
    ? 'Respons ' + clockText(time) + ' / ' + clockText(job.deadline)
    : spray
      ? refilling
        ? 'Isi ulang di mobil'
        : 'Jarak api ' + distance
      : saved + ' / ' + job.residents + ' aman'
  const hint = drive
    ? target.meters > 8
      ? 'Ikuti garis merah'
      : ready
        ? 'X · Turun'
        : 'Berhenti dulu'
    : spray
      ? blocked
        ? 'Pindah ke sisi api'
        : refilling
          ? ready
            ? 'Tahan B · Isi air'
            : 'Dekati mobil · ' + distance
          : ready
            ? 'Tahan B · Semprot'
            : 'Dekati api atau mobil'
      : ready
        ? 'X · Evakuasi'
        : 'Dekati warga'
  for (const [tag, value] of [
    ['strong', title],
    ['span', detail],
    ['small', hint],
  ]) {
    const el = $('#fireHud ' + tag)
    if (el.textContent !== value) el.textContent = value
  }
  $('#fireHud').classList.toggle('late', drive && time > job.deadline)
  $('#fireHud progress').value = drive
    ? Math.min(1, time / job.deadline)
    : spray
      ? water / capacity
      : saved / job.residents
  const hose = $('#hose')
  hose.hidden = !spray
  hose.disabled = !ready
  const label = refilling ? 'Isi air' : 'Semprot'
  if (hose.textContent !== label) hose.textContent = label
  hose.classList.toggle('active', c.spraying)
  document.body.classList.toggle('hosing', spray)
}
