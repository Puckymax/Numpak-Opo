// Isolate the junction code from rendering, UI, audio and the rest of Solo.
// Keep both main crossings and the same stationary background traffic in all configurations. The active run
// advances eight (one entrance) or twelve (two entrances), recycling after merge.
import assert from 'node:assert/strict'
import { linkCorridor } from './src/corridor.mjs'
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
  const dual = enabled === 2
  const east = makeCrossing(353, mainAt, 6, 10.3)
  const crossing = makeCrossing(212, mainAt, 5, 10.3)
  const traffic = Array.from({ length: 45 }, (_, i) => ({
    X: i % 2 ? 180 - i * 7 : 255 + i * 7,
    half: i % 4 ? 2.17 : 4.18,
    offset: i % 2 ? -5.35 : 1.55,
  }))
  const queue = []
  const flow = dual && linkCorridor(crossing, east)
  if (enabled) {
    crossing.branch = junction(mainAt, dual)
    if (dual) crossing.branch.flow = crossing.branch.right.flow = flow
    for (let i = 0; i < (dual ? 12 : 8); i++) {
      const car = { right: i >= 8, half: i % 3 ? 0.95 : 2.17, spd: 8 }
      arrive(car, -12 - (i % 8) * 10)
      queue.push(car)
      traffic.push(car)
    }
  }
  let exits = 0
  const start = process.cpuUsage()
  for (let k = 0; k < steps; k++) {
    if (dual) flow.update(traffic)
    east.update(dt, traffic, 148, 0, 2.17)
    crossing.update(dt, traffic, 148, 0, 2.17)
    for (const c of queue) {
      if (c.branch) {
        advanceBranch(c.right ? crossing.branch.right : crossing.branch, c, traffic, dt, null, null, 0.5)
        if (!c.branch) exits++
      } else {
        c.X += c.spd * dt
        if (c.X > 280 && !queue.some((other) => other.right === c.right && other.branch?.d < -100))
          arrive(c, -112)
      }
    }
  }
  const { user, system } = process.cpuUsage(start)
  if (enabled) assert(exits >= 6)
  return { us: (user + system) / steps, exits }
}
const samples = [[], [], []]
for (let pass = 0; pass <= 5; pass++) {
  for (const mode of [0, 1, 2]) {
    const result = measure(mode)
    if (pass) samples[mode].push(result.us)
  }
}
const [base, active, corridor] = samples.map((s) => s.sort((a, b) => a - b)[2])
console.log({
  steps,
  base,
  active,
  corridor,
  delta6F: corridor - active,
  unit: 'µs CPU per langkah, median lima uji',
})
