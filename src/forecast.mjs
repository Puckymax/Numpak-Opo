// One continuous front: cloud cover builds before precipitation, then clears
// after the last drops. Only active simulation seconds advance this model.
export const conditions = ['Cerah', 'Berawan', 'Mendung', 'Gerimis', 'Hujan deras']
const smooth = (x) => x * x * (3 - 2 * x)
const clamp = (x) => Math.max(0, Math.min(1, x))
const rainAt = (x) => clamp((x - 2) / 2) ** 2

export function forecast(random = Math.random) {
  let level = 0,
    start = 0,
    target = 0,
    elapsed = 0,
    duration = 0
  let automatic = false,
    direction = 1,
    hold = 0,
    water = 0
  function move(to) {
    start = level
    target = to
    elapsed = 0
    duration = Math.abs(to - level) * (automatic ? 12 : 3)
  }
  function select(to, instant = false) {
    if (to !== 'auto' && (!Number.isInteger(to) || !conditions[to])) return false
    if (to === 'auto') {
      if (automatic) return true
      automatic = true
      direction = level >= 3 ? -1 : 1
      move(direction > 0 ? Math.floor(level) + 1 : Math.ceil(level) - 1)
    } else {
      automatic = false
      if (instant) {
        level = to
        if (to === 4) water = 1
      }
      move(to)
    }
    hold = 0
    return true
  }
  function absorb(seconds) {
    const rain = rainAt(level)
    // A thin film forms first. The same drains take 36 s to empty a full road.
    water = clamp(water + seconds * (rain / 6 - (1 - rain) / 36))
  }
  function advance(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return
    while (dt > 0) {
      if (elapsed < duration) {
        // Bound integration error when a slow frame spans the onset of rain.
        const step = Math.min(dt, duration - elapsed, 1 / 30)
        elapsed += step
        level = start + (target - start) * smooth(elapsed / duration)
        if (duration - elapsed < 1e-10) {
          elapsed = duration
          level = target
          if (automatic) hold = 8 + random() * 16
        }
        absorb(step)
        dt -= step
      } else if (!automatic || hold > 0) {
        const step = automatic ? Math.min(dt, hold) : dt
        absorb(step)
        if (automatic) hold -= step
        dt -= step
      } else {
        if (target === 0 || target === 4) direction *= -1
        move(target + direction)
      }
    }
  }
  return {
    select,
    advance,
    get automatic() {
      return automatic
    },
    get target() {
      return target
    },
    get changing() {
      return elapsed < duration
    },
    get level() {
      return level
    },
    get label() {
      return conditions[Math.round(level)]
    },
    get cloud() {
      return smooth(clamp(level / 2.6))
    },
    get rain() {
      return rainAt(level)
    },
    get water() {
      return water
    },
  }
}
