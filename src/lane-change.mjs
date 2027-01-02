import { parkingProjection } from './bus-sim.mjs'
import { inner } from './corridor.mjs'
import { lane as outer } from './junction.mjs'

// Eastbound Danar Hadi only. Keep both the obstacle and the manoeuvre
// between the clear zones of the crossings at X -548 and -304.
const announce = 1.2,
  length = 20

// Project at the obstacle's own tangent. Using the driver's current
// tangent 45 m upstream can place the obstacle in the wrong lane.
export function roadBody(mainAt, body) {
  if (!body || body.x < -500 || body.x > -336) return null
  const road = mainAt(body.x)
  const p = parkingProjection(road, body)
  return { X: body.x + road[3] * p.side, side: p.side, width: p.width, half: p.half }
}

function covers(body, lane, width) {
  return body && Math.abs(body.side - lane) < body.width + width
}

function blocked(car, to, traffic, end, wet) {
  for (const other of traffic) {
    if (other === car || other.returnIn || other.branch || other.depart) continue
    const d = other.X - car.X
    if (Math.abs(d) > 90) continue
    // The nearest driver gets to pass first. Never jump a queue.
    if (d > 0 && other.X - other.half < end && Math.abs(other.offset - car.offset) < 0.65) return true
    if (other.change && Math.abs(d) < 48) return true
    if (Math.abs(other.offset - to) > 1.9) continue
    const room = Math.abs(d) - car.half - other.half
    if (d >= 0) {
      if (room < length + 10 + wet * 5) return true
    } else {
      const rear = other.lamps?.speed ?? Math.abs(other.spd)
      const speed = car.lamps.speed ?? car.spd
      const brake = Math.max(0, rear * rear - speed * speed) / (6 - wet * 2)
      if (room < 6 + 1.4 * rear + brake + (other.stops ? 9 : 0)) return true
    }
  }
  return false
}

function destination(car, traffic, parked, player, stopped, emergency, wet) {
  if (emergency || car.lamps.shift || car.lamps.yieldTime) return
  const width = car.half < 1 ? 0.65 : 1.2
  const to = car.offset === inner ? outer : inner
  const obstacle = covers(parked, car.offset, width) ? parked : stopped && player
  if (!covers(obstacle, car.offset, width) || obstacle.X > -345) return
  const gap = obstacle.X - car.X - obstacle.half - car.half
  const remaining = Math.max(0, announce - (car.change?.time ?? 0))
  if (gap > 42 || gap < length + 2 + remaining * car.spd) return
  if (covers(obstacle, to, width + 0.25)) return
  // A player on foot can block the path, but never triggers an overtake.
  if (
    player &&
    player !== obstacle &&
    Math.abs(player.X - car.X) < 48 &&
    (covers(player, to, width + 0.5) || covers(player, car.offset, width + 0.5))
  )
    return
  if (blocked(car, to, traffic, obstacle.X, wet)) return
  return to
}

// Recheck the gap on every signal frame. Only claim the second lane
// after the warning, so traffic already there retains priority.
export function planChange(car, traffic, parked, player, stopped, emergency, wet, dt) {
  if (
    dt <= 0 ||
    car.change?.moving ||
    car.X < -505 ||
    car.X > -365 ||
    car.spd <= 0 ||
    car.feeder ||
    (car.lampKind !== 'car' && car.lampKind !== 'bike') ||
    (car.offset !== outer && car.offset !== inner)
  )
    return
  const to = destination(car, traffic, parked, player, stopped, emergency, wet)
  if (to === undefined) {
    car.change = null
    return
  }
  const c = (car.change ??= { to, time: 0, moving: false, distance: 0, offset: car.offset, slope: 0 })
  c.moving = c.time >= announce
  c.time += dt
}

export function sharesLane(a, b) {
  return (
    Math.abs(a.offset - b.offset) < 0.6 ||
    (a.change?.moving && Math.abs(a.change.to - b.offset) < 0.6) ||
    (b.change?.moving && Math.abs(b.change.to - a.offset) < 0.6)
  )
}

// Protect the whole swept lane pair if the player enters mid-turn.
export function changeRoom(car, body) {
  if (
    !body ||
    body.X < car.X ||
    body.side + body.width < outer - 1.35 ||
    body.side - body.width > inner + 1.35
  )
    return Infinity
  return Math.max(0, body.X - car.X - car.half - body.half - 1.1)
}

// Cubic smoothstep, with steering tangent to the path. Distance comes
// from the actual longitudinal movement after braking, never wall time.
export function advanceChange(car, step) {
  const c = car.change
  if (c.moving && step > 0) {
    c.distance += step
    if (c.distance >= length) {
      car.offset = c.to
      car.change = null
      return 0
    }
    const t = c.distance / length
    const delta = c.to - car.offset
    c.offset = car.offset + delta * t * t * (3 - 2 * t)
    c.slope = (delta * 6 * t * (1 - t)) / length
  }
  return Math.sign(c.to - car.offset)
}
