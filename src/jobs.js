import { dailyBoard, dailyButton } from './daily-board'
import { hauls } from './freight.mjs'
import { contracts } from './operator.mjs'
import { calls } from './fire.mjs'
import { routes as courierRoutes } from './courier.mjs'
import { railContracts } from './rail-duty.mjs'
import { rupiah } from './economy.mjs'

// A small vector illustration keeps the job board self-contained offline.
const illustration = `<svg viewBox="0 0 210 100" aria-hidden="true">
  <circle fill="#ffcf4b" cx="139" cy="59" r="49"/>
  <path fill="#0e6869" d="M0 94 0 83H32V64L52 51 73 64V78H106V55H170V72H185V61H206V100H0Z"/>
  <path fill="#12555b" d="M84 59Q128 53 138 28Q153 53 194 59Z"/>
  <path fill="#083a43" d="M9 100V90H207V100Z"/>
  <g stroke-linejoin="round" stroke-linecap="round">
  <g fill="#17333f" stroke="#0a1a25" stroke-width="5">
    <circle cx="54" cy="74" r="21"/><circle cx="139" cy="74" r="21"/>
  </g>
  <g fill="none" stroke="#cee3d9" stroke-width="2">
    <circle cx="54" cy="74" r="17.5"/><circle cx="139" cy="74" r="17.5"/>
    <path d="M54 57V91M37 74H71M42 62L66 86M42 86L66 62M139 57V91M122 74H156M127 62L151 86M127 86L151 62"/>
  </g>
  <path fill="none" stroke="#fd994c" stroke-width="4" d="M54 74 78 42 90 74H54M90 74 104 38H98M104 47 139 74"/>
  <path stroke="#162430" stroke-width="5" d="M69 41H83M98 37H108"/>
  <path fill="#c2382b" stroke="#283037" stroke-width="3" d="M112 46 153 45 170 64 171 77H159C152 47 124 49 117 68L107 53Z"/>
  <path fill="#ffedb3" d="M119 48H152L162 60 150 54H125Z"/>
  <path fill="none" stroke="#183038" stroke-width="3" d="M118 45 151 22M148 44 116 20M118 46 111 23"/>
  <path fill="#ae2e26" stroke="#1c3034" stroke-width="3" d="M106 30Q108 -1 161 19L166 26Q139 21 106 30Z"/>
  <path fill="none" stroke="#ff8052" stroke-width="4" d="M111 23Q121 10 156 19"/>
  <path stroke="#ffde71" stroke-width="3" d="M109 29 164 25"/>
  </g></svg>`

export function jobBoard({ trips, updateWallet, dialog, close, begin, time, openBST, openRail, ojek, openOjek, openCourier, openFire, openOperator, openFreight }) {
  const $ = (selector) => document.querySelector(selector)
  const { jobs, account } = trips
  const route = (job) => `${job.point?.name ?? job.from} <b>→</b> ${job.end}`
  const status = () =>
    account.saved
      ? 'Progres tersimpan di browser ini'
      : 'Penyimpanan tidak tersedia. Saldo baru hanya berlaku selama sesi ini.'
  const show = (title, body) => {
    dialog(title, '<section class="jobs">' + body + '</section>')
    $('dialog').scrollTop = 0
  }
  function summary() {
    const { balance, count, stars } = account.data
    return `<div class="walletCard">
      <small>DOMPET PEMAIN</small><strong>${rupiah(balance)}</strong>
      <span>${count} perjalanan <i>•</i> <b>★ ${count ? (stars / count).toFixed(1).replace('.', ',') : '–'}</b></span>
      ${illustration}</div>`
  }
  function board(tab = 0, back = null) {
    account.refresh()
    updateWallet()
    const { current } = trips
    const history = tab === 2
    const choices = current ? ['Sedang mengantar', 'Riwayat'] : ['Jarak dekat', 'Jarak jauh', 'Riwayat']
    const tabs = choices
      .map((name, i) => {
        const index = i === choices.length - 1 ? 2 : i
        return `<button data-pane="${index}" aria-pressed="${index === tab}">${name}</button>`
      })
      .join('')
    const list = history
      ? account.data.history
          .map((item) => {
            if (item.kind === 'freight') {
              const job = hauls[item.job]
              return `<div class="offer"><div>${job.from} → ${job.to}<small>Truk · ${job.goods} · ${item.condition}%</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'operator') {
              const job = contracts[item.job]
              return `<div class="offer"><div>Operator · ${job.site}<small>${job.material} · ${item.loads} muatan · ${item.seconds} dtk</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'fire') {
              const call = calls[item.job]
              return `<div class="offer"><div>Damkar · ${call.area}<small>${call.name} · ${item.saved} warga aman</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'courier') {
              const job = courierRoutes[item.job]
              return `<div class="offer"><div>${job.from} <b>→</b> ${job.drops.at(-1).name}<small>Kurir · ${job.drops.length} paket · ${job.meters} m</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'ojek') {
              const job = ojek.jobs[item.job]
              return `<div class="offer"><div>${route(job)}<small>Ojek · ${job.passenger} · Tip ${rupiah(item.tip)}</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'rail') {
              const c = railContracts[item.code]
              return `<div class="offer"><div>${c.title}<small>Masinis · ${c.legs} ruas</small></div>
                <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            }
            if (item.kind === 'bst') return `<div class="offer"><div>BST 01 <b>→</b> Gladag<small>${item.passengers} penumpang · ${5-item.skipped.length} halte</small></div>
              <div>+${rupiah(item.total)}<small><b>★ ${item.stars}</b></small></div></div>`
            const job = jobs[item.job]
            return `<div class="offer"><div>${route(job)}<small>${job.passenger} · Tip ${rupiah(item.tip)}</small></div>
        <div>+${rupiah(item.price + item.tip)}<small><b>★ ${item.stars}</b></small></div></div>`
          })
          .join('') || '<p>Belum ada perjalanan selesai. Pilih rute untuk mulai mengayuh.</p>'
      : current
        ? `<div class="offer"><div>${route(current)}<small>${current.passenger} · ${current.meters} m</small></div>
        <div>${rupiah(current.price)}</div></div>
        <button id="keepRide" class="yellow">Lanjut mengantar</button><button id="endRide">Batalkan tanpa bayaran</button>`
        : jobs
            .slice(tab * 4, tab * 4 + 4)
            .map((job) => {
              const wait = Math.ceil(job.point.ready - time())
              return `<button class="offer" data-job="${job.id}" ${wait > 0 ? 'disabled' : ''}>
          <span>${route(job)}<small>${job.passenger} · ${job.meters} m</small></span>
          <span>${rupiah(job.price)}<small>${wait > 0 ? 'Tunggu ' + wait + ' dtk' : 'Mulai  ›'}</small></span></button>`
            })
            .join('')
    show(
      back ? 'Riwayat dompet' : 'Pekerjaan',
      `${summary()}${back ? '' : '<div class="jobLinks"><button id="jobBST" class="bstLink"><b>BST 01</b> Sopir</button><button id="jobRail" class="bstLink"><b>KA</b> Masinis</button><button id="jobOjek" class="bstLink">Ojek online</button><button id="jobCourier" class="bstLink">Kurir</button><button id="jobFire" class="bstLink">Damkar</button><button id="jobOperator" class="bstLink">Alat berat</button><button id="jobFreight" class="bstLink">Pengiriman barang · Truk</button>' + dailyButton(account.daily) + '</div>'}
      ${back ? '' : `<h3 class="cabLabel">Becak Solo</h3><div class="jobTabs">${tabs}</div>`}
      <p>${history ? 'Lima perjalanan terakhir' : current ? 'Ikuti garis kuning. Berhenti dalam jarak 8 m lalu tekan B atau ketuk Antar.' : 'Pilih rute untuk langsung berangkat bersama penumpang dari pangkalan.'}</p>
      <div class="offers">${list}</div>
      <p class="saveInfo">${status()}</p>
      ${back ? '<button id="reportBack" class="yellow shiftAction">Kembali ke laporan</button>' : `<details><summary>Tarif dan penilaian becak</summary><p>Rp5.000 + Rp500 per 25 m rute, dibulatkan ke kelipatan terdekat. Mulai dari 5 bintang. Benturan mulai 2 m/s atau memutar lebih dari 35% mengurangi nilai. Tip Rp2.000 untuk 5 bintang, Rp1.000 untuk 4. Menunggu tidak mengurangi nilai. Waktu tunggu pangkalan berjalan saat bermain.</p></details>`}`,
    )
    if (back) { $('#reportBack').onclick = back; return }
    $('#jobDaily').onclick = () => daily(tab)
    $('#jobBST').onclick = openBST
    $('#jobFreight').onclick = openFreight
    $('#jobFreight').disabled = !!current
    $('#jobOperator').onclick = openOperator
    $('#jobOperator').disabled = !!current
    $('#jobFire').onclick = openFire
    $('#jobFire').disabled = !!current
    $('#jobCourier').onclick = openCourier
    $('#jobCourier').disabled = !!current
    $('#jobOjek').disabled = !!current
    $('#jobOjek').onclick = openOjek
    $('#jobRail').onclick = openRail
    document.querySelectorAll('[data-pane]').forEach((b) => (b.onclick = () => board(+b.dataset.pane)))
    document.querySelectorAll('[data-job]').forEach((b) => (b.onclick = () => begin(jobs[+b.dataset.job])))
    if ($('#keepRide')) {
      $('#keepRide').onclick = close
      $('#endRide').onclick = () => {
        trips.cancel()
        board()
      }
    }
  }
  function daily(tab=0) {
    dailyBoard({
      account, show, updateWallet, active:!!trips.current, back:()=>board(tab),
      open:{
        becak:()=>{ board(); $('.cabLabel').scrollIntoView({block:'start'}) },
        bst:openBST, rail:openRail, ojek:openOjek, courier:openCourier, fire:openFire,
        operator:openOperator, freight:openFreight,
      },
    })
  }
  function receipt() {
    const item = account.data.history[0]
    const order = item.kind === 'ojek'
    const job = (order ? ojek.jobs : jobs)[item.job]
    const comments = [item.impacts && item.impacts + ' benturan', item.detour && 'Jalur memutar'].filter(
      Boolean,
    )
    show(
      order ? 'Order selesai' : 'Penumpang tiba',
      `<div class="bill">
      <span class="stars" aria-label="${item.stars} dari 5 bintang">${'★'.repeat(item.stars)}<span>${'★'.repeat(5 - item.stars)}</span></span>
      <h3>${route(job)}</h3><p>${job.passenger} · ${comments.join(' · ') || 'Perjalanan nyaman dan langsung'}</p>
      <div>Tarif · ${job.meters} m<span>${rupiah(item.price)}</span></div>
      <div>Tip penumpang<span>${rupiah(item.tip)}</span></div>
      <div class="income">Diterima<b>+${rupiah(item.price + item.tip)}</b></div>
      <div>Saldo dompet<strong>${rupiah(account.data.balance)}</strong></div>
      <p class="saveInfo">${status()}</p>
      <footer><button id="keepDriving">Jalan bebas</button><button class="yellow" id="moreJobs">${order ? 'Order lagi' : 'Cari penumpang'}</button></footer>
      </div>`,
    )
    $('#keepDriving').onclick = close
    $('#moreJobs').onclick = order ? openOjek : () => board()
  }
  return { board, receipt, daily }
}
