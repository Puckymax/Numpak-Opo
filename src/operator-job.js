import { contracts, guidance, wages } from './operator.mjs'
import { rupiah } from './economy.mjs'
import { clockText } from './shift.mjs'

const $ = (s) => document.querySelector(s)
const excavator = `<svg viewBox="0 0 212 106" aria-hidden="true">
<circle cx="131" cy="69" r="64" fill="#ffba54"/>
<path fill="#935835" d="M0 104L26 75L43 83L63 59L133 79L174 75L193 59L212 79V106H0Z"/>
<path fill="#25272f" d="M0 98L162 96L185 85L212 93V106H0Z"/>
<g stroke="#202738" stroke-width="3" stroke-linejoin="round">
<rect x="26" y="75" width="93" height="22" rx="11" fill="#525462"/>
<path stroke-width="10" stroke-linecap="round" stroke-dasharray="1 14" d="M38 86H111"/>
<path d="M21 75V58Q21 50 29 50H55V30H86L98 58H118V75Z" fill="#ffbc18"/>
<path d="M62 37H81L89 56H62Z" fill="#ade4e1"/>
<path d="M28 57H46M28 63H46M35 50V38H41"/>
<path fill="#ffc526" d="M96 58L117 16L164 9L184 61L174 64L155 23L128 28L111 66Z"/>
<path d="M170 53L189 55L194 76L151 85L170 71Z" fill="#4f5963"/>
<path d="M112 47L124 25L148 21M156 15L181 60" stroke="#fff7c8"/>
<circle cx="158" cy="16" r="4" fill="#596578"/>
</g></svg>`
const rules =
  '<details><summary>Upah dan penilaian</summary><p>Upah dasar ditambah Rp5.000 per muatan. Raih dua bonus masing-masing Rp10.000 dan satu bintang dengan menyelesaikan kontrak sesuai target waktu dan menekan B hanya saat siap. Upah tetap dibayar jika lewat waktu.</p></details>'
export function operatorBoard({ operator, account, dialog, close, back, begin, cancel, history }) {
  function show(title, heading, sub, body) {
    dialog(
      title,
      `<section class="jobs operatorJob"><div class="walletCard"><small>OPERATOR EXCAVATOR</small><strong>${heading}</strong><span>${sub}</span>${excavator}</div>${body}</section>`,
    )
    $('dialog').scrollTop = 0
  }
  function list() {
    show(
      'Operator alat berat',
      'Kontrak muat',
      'Solo Raya',
      `<p>Pilih lokasi. Pindahkan material dari tumpukan ke bak biru dengan excavator.</p>
 <div class="offers">${contracts
   .map(
     (j) => `<button class="offer" data-contract="${j.id}">
 <span>${j.site} · ${j.material}<small>${j.loads} muatan · Target ${clockText(j.limit)}</small></span>
 <span><small>Hingga</small>${rupiah(wages(j, 0, 0).total)} ›</span></button>`,
   )
   .join('')}</div>
 ${rules}<button class="shiftAction" id="opBack">Semua pekerjaan</button>`,
    )
    $('#opBack').onclick = back
    for (const b of document.querySelectorAll('[data-contract]'))
      b.onclick = () => detail(contracts[+b.dataset.contract])
  }
  function detail(job) {
    const c = operator.current
    const left = job.source > 0
    show(
      c ? 'Kontrak aktif' : 'Kontrak pemuatan',
      job.site,
      job.material + ' · ' + (c ? c.loads + '/' : '') + job.loads + ' muatan',
      `<h3 class="cabLabel">${c ? clockText(c.time) + ' · ' + c.misses + ' salah aksi' : 'Dasar ' + rupiah(job.base)} · Target ${clockText(job.limit)}</h3>
 <ol class="manifest">
 <li><b>1</b>Putar ke tumpukan<small>${left ? 'Q kiri' : 'E kanan'}</small></li>
 <li><b>2</b>Turunkan dan gali<small>K lalu B</small></li>
 <li><b>3</b>Angkat dan putar<small>J lalu ${left ? 'E' : 'Q'}</small></li>
 <li><b>4</b>Tuang ke bak<small>B</small></li></ol>
 <p>Rantai terkunci di lokasi kerja. Tahan tombol yang menyala sampai lengan berhenti. Ketuk B sekali untuk menggali atau menuang.</p>
 <div class="jobLinks"><button id="operatorBack">${c ? 'Batalkan' : 'Kembali'}</button><button class="yellow" id="operatorGo">${c ? 'Lanjut' : 'Mulai kerja'}</button></div>${rules}`,
    )
    $('#operatorGo').onclick = c ? close : () => begin(job)
    $('#operatorBack').onclick = c ? confirmCancel : list
  }
  function status() {
    detail(operator.current.job)
  }
  function confirmCancel() {
    dialog(
      'Batalkan kontrak?',
      `<section class="jobs"><p>Muatan saat ini akan hilang dan kontrak ini tidak dibayar. Saldo sebelumnya tetap tersimpan.</p><div class="jobLinks"><button id="operatorKeep" class="yellow">Kembali</button><button id="operatorCancel">Ya, batalkan</button></div></section>`,
    )
    $('#operatorKeep').onclick = status
    $('#operatorCancel').onclick = cancel
  }
  function receipt(item) {
    const job = contracts[item.job]
    dialog(
      'Kontrak selesai',
      `<section class="jobs"><div class="bill">
 <span class="stars" aria-label="${item.stars} dari 5 bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
 <h3>${job.site} · ${job.material}</h3><p>${clockText(item.seconds)} / ${clockText(job.limit)} · ${item.misses} salah aksi</p>
 <div>Upah dasar<span>${rupiah(item.base)}</span></div>
 <div>${item.loads} muatan<span>${rupiah(item.volume)}</span></div>
 <div>Bonus waktu<span>${rupiah(item.timely)}</span></div>
 <div>Bonus ketepatan<span>${rupiah(item.accuracy)}</span></div>
 <div class="income">Diterima<b>+${rupiah(item.total)}</b></div>
 <div>Saldo dompet<strong>${rupiah(account.data.balance)}</strong></div>
 <p class="saveInfo">${account.saved ? 'Progres tersimpan di browser ini' : 'Saldo baru hanya berlaku selama sesi ini.'}</p>
 <button id="operatorHistory">Riwayat dompet</button>
 <footer><button id="operatorFree">Jalan bebas</button><button id="operatorMore" class="yellow">Kontrak lain</button></footer></div></section>`,
    )
    $('dialog').scrollTop = 0
    $('#operatorHistory').onclick = () => history(() => receipt(item))
    $('#operatorFree').onclick = close
    $('#operatorMore').onclick = list
  }
  return { list, status, receipt }
}

export function operatorHud(c, write) {
  const next = guidance(c)
  write('#operatorHud strong', c.job.site + ' · ' + c.job.material)
  write('#operatorHud span', c.loads + ' / ' + c.job.loads + ' muatan')
  write('#operatorHud time', clockText(c.time) + ' / ' + clockText(c.job.limit))
  $('#operatorHud time').classList.toggle('late', c.time > c.job.limit)
  write(
    '#opHint',
    (next.key ? (next.key === 'b' ? 'Tekan ' : 'Tahan ') + next.key.toUpperCase() + '  ·  ' : '') +
      next.label,
  )
  write('#opAction span', c.full ? 'Tuang' : 'Gali')
  for (const b of $('#extra').children) b.classList.toggle('next', (b.dataset.key || 'b') === next.key)
}
