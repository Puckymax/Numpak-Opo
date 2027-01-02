// Isolate the junction code from rendering, UI, audio and the rest of Solo.
// Keep the same stationary background traffic for both configurations. The active run
// additionally advances all eight inbound actors and recycles them after exit.
import assert from 'node:assert/strict'
import { makeCrossing } from './src/crossings.mjs'
import { junction, arrive, advanceBranch } from './src/junction.mjs'

const dt = 0.016
const steps = 15000
function mainAt(x, s = 0) {
  const slope = x >= 211.8 ? 41.6 / 140.9 : 32.8 / 112.9
  const a = 1 / Math.hypot(1, slope),
    b = a * slope
  return [x - b * s, 21.3 + (x - 211.8) * slope + a * s, a, b]
}

function measure(enabled) {
  const crossing = makeCrossing(212, mainAt, 5, 10.3)
  const traffic = Array.from({ length: 45 }, (_, i) => ({
    X: i % 2 ? 180 - i * 7 : 255 + i * 7,
    half: i % 4 ? 2.17 : 4.18,
    offset: i % 2 ? -5.35 : 1.55,
  }))
  const queue = []
  if (enabled) {
    crossing.branch = junction(mainAt)
    for (let i = 0; i < 8; i++) {
      const car = { half: i % 3 ? 0.95 : 2.17, spd: 8 }
      arrive(car, -12 - i * 10)
      queue.push(car)
      traffic.push(car)
    }
  }
  let exits = 0
  const start = process.cpuUsage()
  for (let k = 0; k < steps; k++) {
    crossing.update(dt, traffic, 148, 0, 2.17)
    for (const c of queue) {
      if (c.branch) {
        advanceBranch(crossing.branch, c, traffic, dt, null, null, 0.5)
        if (!c.branch) exits++
      } else {
        c.X += c.spd * dt
        if (c.X > 280) arrive(c, -112)
      }
    }
  }
  const { user, system } = process.cpuUsage(start)
  if (enabled) assert(exits >= 6)
  return { us: (user + system) / steps, exits }
}
const samples = [[], []]
for (let pass = 0; pass <= 5; pass++) {
  for (const mode of [0, 1]) {
    const result = measure(mode)
    if (pass) samples[mode].push(result.us)
  }
}
const [base, active] = samples.map((s) => s.sort((a, b) => a - b)[2])
console.log({ steps, base, active, delta: active - base, unit: 'µs CPU per langkah, median lima uji' })
