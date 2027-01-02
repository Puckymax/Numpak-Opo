import { parkingProjection } from './bus-sim.mjs'
import { passingZone } from './passing-zones.mjs'
import { inner } from './corridor.mjs'
import { lane as outer } from './junction.mjs'

const announce = 1.2,
  length = 20,
  endBuffer = 8,
  clearance = 12

// Project at the obstacle's own tangent. Using the driver's current
// tangent 45 m upstream can place the obstacle in the wrong lane.
export function roadBody(mainAt, body, speed = 0) {
  if (!body || !passingZone(body.x, 48)) return null
  const road = mainAt(body.x)
  const p = parkingProjection(road, body)
  return { X: body.x + road[3] * p.side, side: p.side, width: p.width, half: p.half, speed: Math.abs(speed) }
}

function covers(body, lane, width) {
  return body && Math.abs(body.side - lane) < body.width + width
}

function rearRoom(car, rear, wet, bus = false) {
  const speed = car.lamps.speed ?? car.spd
  const brake = Math.max(0, rear * rear - speed * speed) / (6 - wet * 2)
  return 6 + 1.4 * rear + brake + (bus ? 9 : 0)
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
      if (room < rearRoom(car, rear, wet, other.stops)) return true
    }
  }
  return false
}

// The obstacle may move or disappear after the first lane change. Keep
// its original front edge as a minimum, then check live bodies in both lanes.
function onLanes(body) {
  return body && body.side + body.width >= outer - 1.35 && body.side - body.width <= inner + 1.35
}

function returnClear(car, body, wet) {
  if (!onLanes(body)) return true
  const gap = Math.abs(body.X - car.X) - car.half - body.half
  if (body.X >= car.X) return gap >= length + 10 + wet * 5
  return gap >= Math.max(clearance, rearRoom(car, body.speed ?? 0, wet))
}

function candidate(car, traffic, parked, player, stopped, emergency, wet, zone) {
  if (emergency || car.lamps.shift || car.lamps.yieldTime) return
  if (car.pass) {
    if (car.X - car.half < car.pass.front + clearance || car.lamps.speed < 2) return
    if (!returnClear(car, parked, wet) || !returnClear(car, player, wet)) return
    if (blocked(car, car.pass.lane, traffic, car.X + car.half + length + 10 + wet * 5, wet)) return
    return car.pass
  }
  const width = car.half < 1 ? 0.65 : 1.2
  const to = car.offset === inner ? outer : inner
  const obstacle = covers(parked, car.offset, width) ? parked : stopped && player
  if (!covers(obstacle, car.offset, width) || obstacle.X > zone.finish - endBuffer) return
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
  return { lane: to, front: obstacle.X + obstacle.half }
}

// Recheck the gap on every signal frame. Only claim the second lane
// after the warning, so traffic already there retains priority.
export function planChange(car, traffic, parked, player, stopped, emergency, wet, dt) {
  if (dt <= 0 || car.change?.moving) return
  const zone = passingZone(car.X)
  if (!zone || (car.pass && passingZone(car.pass.start) !== zone)) {
    car.change = car.pass = null
    return
  }
  if (car.pass) {
    const remaining = Math.max(0, announce - (car.change?.time ?? 0))
    const finish = car.X + car.half + length + (remaining + dt) * car.spd
    if (car.X < car.pass.start || car.offset === car.pass.lane || finish > zone.finish) {
      car.pass = null
      car.change = null
    }
  }
  if (
    (!car.pass && car.X > zone.finish - length - endBuffer) ||
    car.spd <= 0 ||
    car.feeder ||
    (car.lampKind !== 'car' && car.lampKind !== 'bike') ||
    (car.offset !== outer && car.offset !== inner)
  )
    return
  const target = candidate(car, traffic, parked, player, stopped, emergency, wet, zone)
  if (!target) {
    // A lost gap during the return warning ends this attempt. Do not
    // keep switching the blinker back on while approaching the crossing.
    if (car.change) car.pass = null
    car.change = null
    return
  }
  const c = (car.change ??= {
    to: target.lane,
    time: 0,
    moving: false,
    distance: 0,
    offset: car.offset,
    slope: 0,
  })
  c.front = target.front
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
  if (!onLanes(body) || body.X < car.X) return Infinity
  // Compute a fixed stop coordinate first. Subtracting each half from
  // the gap can leave a sub-ULP step that advances steering but not X.
  const stop = body.X - (car.half + body.half + 1.1)
  return Math.max(0, stop - car.X)
}

// Cubic smoothstep, with steering tangent to the path. Distance comes
// from the actual longitudinal movement after braking, never wall time.
export function advanceChange(car, step) {
  const c = car.change
  if (c.moving && step > 0) {
    c.distance += step
    if (c.distance >= length) {
      car.pass = car.pass ? null : { lane: car.offset, front: c.front, start: car.X }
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
