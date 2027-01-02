import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudDrizzle,
  CloudRain,
  RefreshCw,
  createElement,
} from 'lucide'
import { conditions } from './forecast.mjs'

const symbols = [Sun, CloudSun, Cloud, CloudDrizzle, CloudRain, RefreshCw]
const symbol = (index, night) =>
  createElement(night && index < 2 ? (index ? CloudMoon : Moon) : symbols[index], {
    'aria-hidden': 'true',
  })

export function weatherControls({ climate, dialog, close, toast }) {
  const button = document.querySelector('#weather')
  const { front } = climate
  let previous = -1
  function refresh() {
    const night = climate.elevation < -4
    const key = Math.round(front.level) + 8 * Number(front.automatic) + 16 * Number(night) + 32 * (climate.current + 1)
    if (previous === key) return
    previous = key
    button.replaceChildren(symbol(Math.round(front.level), night))
    button.classList.toggle('automatic', front.automatic)
    button.title =
      'Cuaca • ' +
      climate.label +
      (front.automatic ? ' • Otomatis' : '') +
      ' · Ketuk untuk berganti, tahan untuk mengatur (6)'
    button.setAttribute('aria-label', button.title)
  }
  function quick(index) {
    climate.choose(index)
    refresh()
    toast('Solo • ' + climate.label)
  }
  function open() {
    const night = climate.elevation < -4
    const percent = (x) => Math.round(100 * x) + '%'
    const gauge = (name, x) =>
      `<div>${name}<strong>${percent(x)}</strong><div><i style="width:${percent(x)}"></i></div></div>`
    let next = front.automatic ? 5 : front.target
    dialog(
      'Cuaca Solo',
      `<section class="forecast">
      <div class="weatherNow">
        <div class="weatherSky ${night ? 'night' : 'day'}">
          <div><small>SAAT INI${front.automatic ? ' • OTOMATIS' : ''}</small>
            <strong>${front.label}</strong></div>
          ${symbol(Math.round(front.level), night).outerHTML}
        </div>
        <div class="weatherLevels">${gauge('Hujan', front.rain)}${gauge('Jalan basah', front.water)}</div>
      </div>
      <div class="weatherOptions">
        ${[...conditions, 'Otomatis'].map((name, i) => `<button data-sky="${i}">${symbol(i, night).outerHTML}${name}</button>`).join('')}
      </div>
      <div class="weatherFoot"><p aria-live="polite" id="weatherTip"></p>
        <button class="yellow" id="applyWeather">Terapkan</button></div>
    </section>`,
    )
    const choices = document.querySelectorAll('[data-sky]')
    function pick(i) {
      next = i
      for (const b of choices) b.setAttribute('aria-pressed', Number(b.dataset.sky) === next)
      const duration = Math.ceil(Math.abs(next - front.level) * 3)
      document.querySelector('#weatherTip').textContent =
        next === 5
          ? 'Cuaca berganti selama bermain, meski jam Solo dibekukan.'
          : duration
            ? 'Beralih ke ' + conditions[next].toLowerCase() + ' dalam ' + duration + ' detik.'
            : 'Pertahankan cuaca ini sampai kamu menggantinya.'
    }
    choices.forEach((b, i) => (b.onclick = () => pick(i)))
    pick(next)
    document.querySelector('#applyWeather').onclick = () => {
      climate.transition(next === 5 ? 'auto' : next)
      close()
      refresh()
      toast(front.automatic ? 'Cuaca otomatis aktif' : 'Cuaca • ' + conditions[next])
    }
  }
  // A short tap retains the original Cerah / Pagi / Hujan shortcuts.
  let timer,
    held = false
  button.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    held = false
    timer = setTimeout(() => {
      held = true
      open()
    }, 500)
  }
  button.onpointerup = button.onpointerleave = button.onpointercancel = () => clearTimeout(timer)
  button.oncontextmenu = (e) => e.preventDefault()
  button.onclick = (e) => {
    if (!held || e.detail === 0) quick((climate.current + 1) % 3)
    held = false
  }
  refresh()
  return { open, quick, refresh }
}
