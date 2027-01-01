import { doorOffset } from './foot.mjs'
import { exchangeTime } from './transit-sim.mjs'

// Vehicle-local keys [seconds, x, z, floor, yaw, seated]. Negative Z is
// forward. Keep separate door wells for the two directions on the bus.
const left = Math.PI / 2
const seat = [-0.797, -0.78, 0.72, 0, 1]
const busOut = [
  [0, ...seat],
  [0.55, -0.797, -1.085, 0.72, 0],
  [0.83, -0.45, -1.085, 0.72, -left],
  [1.09, 0, -1.085, 0.72, -left],
  [1.42, 0, -0.7, 0.72, -Math.PI],
  [2.25, 0, 0.98, 0.72, -Math.PI],
  [2.57, -0.27, 1.2, 0.72, -3 * left],
  [3, -1.09, 1.2, 0.72, -3 * left],
  [3.26, -1.35, 1.2, 0.39, -3 * left],
  [3.54, -1.68, 1.2, 0, -3 * left],
  [4.44, -3.2, 1.2, 0, -3 * left],
  [4.9, -3.24, 1.58, 0, -Math.PI],
]
const busIn = [
  [3.5, -3.21, -2.9, 0, -left],
  [4.4, -1.68, -2.9, 0, -left],
  [4.68, -1.35, -2.9, 0.39, -left],
  [4.94, -1.09, -2.9, 0.72, -left],
  [5.4, -0.22, -2.9, 0.72, -left],
  [5.73, 0, -2.59, 0.72, -Math.PI],
  [6.46, 0, -1.32, 0.72, -Math.PI],
  [6.78, -0.23, -1.085, 0.72, -3 * left],
  [7.17, -0.797, -1.085, 0.72, -3 * left],
  [7.45, -0.797, -1.085, 0.72, -4 * left],
  [7.97, ...seat.slice(0, 3), -4 * left, 1],
]
const railOut = [
  [1, 0.59, -4.47, 1.12, 0, 1],
  [1.48, 0.59, -4.84, 1.12, 0],
  [1.76, 0.31, -4.84, 1.12, left],
  [1.98, 0, -4.84, 1.12, left],
  [2.21, 0, -5.1, 1.12, 0],
  [2.67, 0, -doorOffset, 1.12, 0],
  [2.89, 0.31, -doorOffset, 1.12, -left],
  [4.03, 2.53, -doorOffset, 1.12, -left],
  [4.5, 2.88, -6.69, 1.12, -0.38],
]
const railIn = [
  [4.5, 2.88, -5.23, 1.12, 1.96],
  [4.97, 2.53, -doorOffset, 1.12, left],
  [6.11, 0.31, -doorOffset, 1.12, left],
  [6.33, 0, -doorOffset, 1.12, Math.PI],
  [6.79, 0, -5.1, 1.12, Math.PI],
  [7.02, 0.06, -4.84, 1.12, 3 * left],
  [7.34, 0.59, -4.84, 1.12, 3 * left],
  [7.55, 0.59, -4.84, 1.12, 4 * left],
  [exchangeTime, 0.59, -4.47, 1.12, 4 * left, 1],
]

function clip(keys) {
  const distance = [0]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1],
      b = keys[i]
    distance.push(distance[i - 1] + Math.hypot(b[1] - a[1], b[2] - a[2]))
  }
  return (time) => {
    let i = 0
    while (i < keys.length - 2 && keys[i + 1][0] < time) i++
    const [start, x, z, h, yaw, sit = 0] = keys[i]
    const [end, u, v, k, turn, sat = 0] = keys[i + 1]
    const f = Math.max(0, Math.min(1, (time - start) / (end - start)))
    const ease = f * f * (3 - 2 * f)
    const travel = distance[i] + f * (distance[i + 1] - distance[i])
    const moving = Math.max(0, Math.min(1, (time - keys[0][0]) / 0.42, (keys.at(-1)[0] - time) / 0.42))
    return {
      x: x + (u - x) * f,
      z: z + (v - z) * f,
      y: h + (k - h) * ease,
      yaw: yaw + (turn - yaw) * ease,
      sit: sit + (sat - sit) * ease,
      phase: (travel * Math.PI) / 0.63,
      moving,
    }
  }
}
const routes = { bus: [clip(busOut), clip(busIn)], rail: [clip(railOut), clip(railIn)] }

// Alternate the same two actors. The one boarding at stop i stays seated
// between stops and gets up as the outgoing passenger at stop i+1.
export function exchangePose(mode, index, actor, stopped, time, terminal) {
  const entering = actor !== index % 2
  if (entering && (terminal || !stopped)) return null
  if (!entering && ((mode === 'bus' && index === 0) || (!stopped && terminal))) return null
  return routes[mode][Number(entering)](stopped ? time : 0)
}
