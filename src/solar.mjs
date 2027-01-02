// Origin and axes match the OSM projection in batara.py. Local civil dates
// are represented by an integer day since 1970, independent of the host zone.
const rad = Math.PI / 180
const lat = -7.57 * rad
const longitude = 110.82
const zone = 7
const dayMs = 86400000
export const rates = [0, 1, 15, 30, 60, 120]
export const solarKey = 'numpak-opo:waktu:v1'
export function soloTime(ms = Date.now()) {
  const local = ms / dayMs + zone / 24
  return { day: Math.floor(local), minute: Math.floor(ms / 60000 + zone * 60) % 1440 }
}
export function clockLabel(minute) {
  const two = (v) => String(Math.floor(v)).padStart(2, '0')
  return two(minute / 60) + ':' + two(minute % 60)
}

// NOAA fractional-year approximation for declination and equation of time.
// The apparent sunrise threshold includes the solar radius and refraction.
export function solarDate(day) {
  const year = new Date(day * dayMs).getUTCFullYear()
  const start = Date.UTC(year, 0, 1)
  const gamma = (2 * Math.PI * (day * dayMs - start)) / (Date.UTC(year + 1, 0, 1) - start)
  const c = Math.cos,
    s = Math.sin
  const e =
    229.18 *
    (0.000075 + 0.001868 * c(gamma) - 0.032077 * s(gamma) - 0.014615 * c(2 * gamma) - 0.040849 * s(2 * gamma))
  const dec =
    0.006918 -
    0.399912 * c(gamma) +
    0.070257 * s(gamma) -
    0.006758 * c(2 * gamma) +
    0.000907 * s(2 * gamma) -
    0.002697 * c(3 * gamma) +
    0.00148 * s(3 * gamma)
  const noon = 720 + 60 * zone - 4 * longitude - e
  const hour = (Math.acos((s(-0.833 * rad) - s(lat) * s(dec)) / (c(lat) * c(dec))) / rad) * 4
  return { day, noon, dawn: noon - hour, dusk: noon + hour, dec }
}

export function sunAt(date, minute) {
  const h = ((minute - date.noon) * rad) / 4
  const cos = Math.cos(date.dec),
    sin = Math.sin(date.dec),
    meridian = cos * Math.cos(h)
  const x = -cos * Math.sin(h)
  const y = Math.sin(lat) * sin + Math.cos(lat) * meridian
  const z = Math.sin(lat) * meridian - Math.cos(lat) * sin
  const altitude = Math.asin(Math.max(-1, Math.min(1, y))) / rad
  return { x, y, z, altitude, azimuth: (Math.atan2(x, -z) / rad + 360) % 360 }
}
export function phaseName(altitude, beforeNoon) {
  if (altitude < -6) return 'Malam'
  if (altitude < 0) return beforeNoon ? 'Fajar' : 'Senja'
  if (altitude < 38) return beforeNoon ? 'Pagi' : 'Sore'
  return 'Siang'
}
function valid({ minute, day, rate }) {
  return (
    Number.isFinite(minute) &&
    minute >= 0 &&
    minute < 1440 &&
    Number.isSafeInteger(day) &&
    day >= 0 &&
    day < 1000000 &&
    rates.includes(rate)
  )
}
export function solarClock(store, now = Date.now()) {
  let state = { day: soloTime(now).day, minute: 480, rate: 30 }
  let saved = true
  try {
    store ??= globalThis.localStorage
    const value = JSON.parse(store.getItem(solarKey))
    if (value && valid(value)) state = { day: value.day, minute: value.minute, rate: value.rate }
  } catch {
    saved = false
  }
  let date = solarDate(state.day)
  function persist() {
    try {
      store.setItem(solarKey, JSON.stringify(state))
      saved = true
    } catch {
      saved = false
    }
  }
  return {
    get date() {
      return date
    },
    get minute() {
      return state.minute
    },
    get rate() {
      return state.rate
    },
    get saved() {
      return saved
    },
    set(minute, rate = state.rate, day = state.day) {
      if (!valid({ minute, rate, day })) return false
      state = { day, minute, rate }
      date = solarDate(day)
      persist()
      return true
    },
    persist,
    advance(dt) {
      if (!state.rate || !(dt > 0) || !Number.isFinite(dt)) return
      state.minute += (dt * state.rate) / 60
      if (state.minute >= 1440) {
        state.day += Math.floor(state.minute / 1440)
        state.minute %= 1440
        date = solarDate(state.day)
      }
    },
  }
}
