import { demandAt, flowLabel } from './density.mjs'
import { clockLabel, phaseName, rates, solarDate, soloTime, sunAt } from './solar.mjs'
import { Sunrise, Sunset, Sun, Moon, Pause, createElement } from 'lucide'

const $ = (s) => document.querySelector(s)
const icon = (shape) => createElement(shape, { 'aria-hidden': 'true' }).outerHTML
const dateLabel = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const landscape = `<svg viewBox="0 0 480 130" preserveAspectRatio="none" aria-hidden="true">
  <path d="M38 111 Q240 -73 442 111" stroke="white" opacity=".55" stroke-width="1.5" stroke-dasharray="3 5" fill="none"/>
  <g id="orb"><circle r="28" opacity=".22"/><circle r="18" opacity=".38"/><circle r="13"/></g>
  <path fill="#445474" opacity=".66" d="M0 88L44 63 82 83 112 81 202 110 280 87 317 81 380 48 388 52 411 67 480 77V130H0Z"/>
  <path fill="#253b58" opacity=".85" d="M0 81L60 94 105 71 178 105 250 101 310 92 380 94 430 80 480 87V130H0Z"/>
  <path fill="#12283c" d="M0 130V103H28V110H51V100H70V109H81V102H97V90H111V102H129V97H141V114H187V99H212V106H228V115H280V98H297V105H326V95H358V109H380V103H444V91H466V97H480V130Z"/>
  <g fill="#0b1927">
  <path d="M0 130V113H28V105H47V119H68V111H79V122H169V113H184V125H205V116H255V105H265V118H312V113H327V120H410V116H480V130Z"/>
  <path d="M48 120V76L43 71H72L68 76V120ZM42 69Q56 63 58 40Q60 63 74 69ZM108 124V111L98 107Q128 103 135 88H147Q154 103 184 107L174 111V124ZM115 98Q136 91 141 77Q146 91 167 98Z"/>
  <path d="M366 119V91H361V86H369L374 62L379 86H387V91H382V119ZM310 122V103H399V122Z"/>
  </g>
  <path fill="#ffde8c" d="M49 78H67V80H49ZM49 94H67V96H49ZM49 109H67V111H49ZM52 84H55V91H52ZM60 84H63V91H60ZM119 113H125V118H119ZM139 113H145V118H139ZM159 113H165V118H159Z"/>
  <path stroke="#ffc25d" stroke-width="4" stroke-dasharray="5 7" d="M321 112H393M217 122H245M449 102H461M96 115H77"/>
</svg>`
export function timePanel({ clock, dialog, close, apply }) {
  let date = clock.date,
    rate = clock.rate
  const presets = [
    ['Pagi', Sunrise],
    ['Siang', Sun],
    ['Senja', Sunset],
    ['Malam', Moon],
  ]
  const profile = Array.from({ length: 49 }, (_, i) => i * 4 + ',' + (27 - 21 * demandAt(i * 30))).join(' ')
  dialog(
    'Waktu Solo',
    `<section class="solarPanel">
    <div id="horizon">${landscape}
      <div class="flowPreview">
        <span>Arus lalu lintas <b id="flowLabel" aria-live="polite"></b></span>
        <svg viewBox="-5 0 202 33" aria-hidden="true">
          <polygon points="0,32 ${profile} 192,32" fill="#48cebe" opacity=".19"/>
          <polyline points="${profile}" stroke="#8ee5d3" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
          <circle id="flowMarker" r="4.6" fill="#ffcc28" stroke="#171e2a" stroke-width="1.4"/>
        </svg>
      </div>
    </div>
    <div class="solarRead"><strong id="solarHour"></strong><div><b id="solarPhase"></b><small id="solarDate"></small></div></div>
    <input id="solarRange" aria-label="Jam simulasi" type="range" min="0" max="1439" step="1" value="${Math.floor(clock.minute)}">
    <div class="solarMarks"><div>${icon(Sunrise)} Terbit <b id="solarRise"></b></div><div>${icon(Sunset)} Terbenam <b id="solarSet"></b></div></div>
    <div class="solarPresets">${presets.map(([label, shape], i) => `<button data-hour="${i}">${icon(shape)}${label}</button>`).join('')}</div>
    <div class="solarRate"><strong>Laju waktu</strong><small id="solarDuration"></small></div>
    <div class="solarSpeeds">${rates.map((v) => `<button data-rate="${v}" aria-label="${v ? v + ' kali' : 'Bekukan jam'}">${v ? v + '×' : icon(Pause)}</button>`).join('')}</div>
    <p>Arus berubah bertahap. Jadwal kerja dan misi harian tetap berjalan seperti biasa.</p>
    ${clock.saved ? '' : '<p class="timeWarning">Penyimpanan tidak tersedia. Pengaturan hanya berlaku selama sesi ini.</p>'}
    <footer><button id="solarNow">WIB sekarang</button><button id="solarApply" class="yellow">Terapkan</button></footer>
  </section>`,
  )
  $('dialog').scrollTop = 0
  const input = $('#solarRange')
  function update() {
    const m = Number(input.value)
    const demand = demandAt(m)
    $('#flowLabel').textContent = flowLabel(demand)
    $('#flowMarker').setAttribute('cx', (m / 1440) * 192)
    $('#flowMarker').setAttribute('cy', 27 - 21 * demand)
    const sun = sunAt(date, m)
    const phase = phaseName(sun.altitude, m < date.noon)
    $('#solarHour').textContent = clockLabel(m)
    $('#solarPhase').textContent = phase + ' · WIB'
    $('#solarDate').textContent = dateLabel.format(date.day * 86400000)
    input.setAttribute('aria-valuetext', clockLabel(m) + ' WIB')
    input.style.setProperty('--fraction', (m / 1439) * 100 + '%')
    $('#solarRise').textContent = clockLabel(Math.round(date.dawn))
    $('#solarSet').textContent = clockLabel(Math.round(date.dusk))
    const t = Math.max(0, Math.min(1, (m - date.dawn) / (date.dusk - date.dawn)))
    $('#orb').setAttribute('transform', 'translate(' + (38 + 404 * t) + ' ' + (111 - 368 * t * (1 - t)) + ')')
    $('#orb').style.opacity = sun.altitude < -0.83 ? 0 : 1
    $('#horizon').className = sun.altitude < -6 ? 'night' : sun.altitude < 18 ? 'gold' : 'blue'
    $('#solarDuration').textContent =
      rate === 0 ? 'Jam dibekukan' : rate === 1 ? '1 hari = 24 jam' : '1 hari = ' + 1440 / rate + ' menit'
    for (const b of document.querySelectorAll('[data-rate]'))
      b.setAttribute('aria-pressed', Number(b.dataset.rate) === rate)
    for (const b of document.querySelectorAll('[data-hour]'))
      b.setAttribute('aria-pressed', Number(b.dataset.hour) === presetTimes().indexOf(m))
  }
  const presetTimes = () => [date.dawn + 48, date.noon, date.dusk + 8, 21 * 60].map(Math.round)
  input.oninput = update
  for (const b of document.querySelectorAll('[data-hour]'))
    b.onclick = () => {
      input.value = presetTimes()[b.dataset.hour]
      update()
    }
  for (const b of document.querySelectorAll('[data-rate]'))
    b.onclick = () => {
      rate = Number(b.dataset.rate)
      update()
    }
  $('#solarNow').onclick = () => {
    const now = soloTime()
    date = solarDate(now.day)
    input.value = now.minute
    rate = 1
    update()
  }
  $('#solarApply').onclick = () => {
    clock.set(Number(input.value), rate, date.day)
    close()
    apply()
  }
  update()
}
