// Fictional one-way service. X is the bus centre, 2.9 m behind the front door.
export const busStops = [
  { name: 'Sriwedari', X: -901, key: 'sri' },
  { name: 'Radya Pustaka', X: -614, key: 'radya' },
  { name: 'Ngarsopuro', X: 132, key: 'ngar' },
  { name: 'Pasar Pon', X: 288, key: 'market' },
  { name: 'Gladag', X: 885, key: 'glad' },
]
export const busLane = -4.84
export const curb = -7.57
// Approximate the parked vehicle as an oriented rectangle in road coordinates.
// A summoned service must not materialise on top of a parked vehicle.
function parkingProjection([u, v, a, b], parked) {
  const dx = parked.x - u,
    dz = parked.z - v
  const along = a * dx + b * dz
  const across = Math.abs(a * dz - b * dx)
  const c = Math.abs(a * Math.sin(parked.angle) + b * Math.cos(parked.angle))
  const s = Math.abs(b * Math.sin(parked.angle) - a * Math.cos(parked.angle))
  return {
    along,
    across,
    half: c * parked.half + s * parked.width,
    width: c * parked.width + s * parked.half,
  }
}
export function blockedBerth(road, parked) {
  const p = parkingProjection(road, parked)
  return Math.abs(p.along) < 4.2 + p.half && p.across < 1.31 + p.width
}

// Project the parked vehicle onto the lane, including vans parked at an angle.
// The movement budget in moveTraffic is measured on the east axis.
export function parkingRoom(road, parked, car) {
  const p = parkingProjection(road, parked)
  const gap = p.along * Math.sign(car.spd)
  const width = car.stops ? 1.31 : car.parts?.cab ? 0.8 : car.half < 1 ? 0.46 : 1
  if (gap <= 0 || p.across >= p.width + width) return Infinity
  return Math.max(0, gap - car.half - p.half - 0.6) * road[2]
}
// Door coordinates in the coach model. Project from its actual heading because
// X alone underestimates the spacing on diagonal stretches of the avenue.
export const busDoors = [-2.9, 1.2]
export const stopCenter = (stop) => stop.X + busDoors[0]
export function curbPoints(mainAt, stop) {
  const [x, z, a, b] = mainAt(stopCenter(stop), curb)
  return busDoors.map((d) => [x - a * d, z - b * d, a, b])
}
export const doorRange = 2.76
export function nearestDoor(points, x, z) {
  let nearest = -1,
    best = doorRange
  for (const [i, [u, v]] of points.entries()) {
    const distance = Math.hypot(x - u, z - v)
    if (distance < best) {
      nearest = i
      best = distance
    }
  }
  return nearest
}
const maxSpeed = 11.11
export const dwellTime = 8
const seconds = (d) => Math.ceil(d / maxSpeed + 6)
export const timetable = busStops.map((stop, i) =>
  busStops.slice(1, i + 1).reduce((sum, b, k) => sum + dwellTime + seconds(b.X - busStops[k].X), 0),
)

export function busService(car) {
  let current = null,
    next = busStops.find((s) => stopCenter(s) > car.X),
    dwell = 0,
    speed = 0,
    role = null,
    closing = 0,
    origin = car.X
  function arrive(stop) {
    current = stop
    car.X = stopCenter(stop)
    next = busStops[busStops.indexOf(stop) + 1]
    speed = dwell = closing = 0
  }
  return {
    car,
    get current() {
      return current
    },
    get next() {
      return next
    },
    get role() {
      return role
    },
    get dwell() {
      return dwell
    },
    get speed() {
      return speed
    },
    get door() {
      return current ? Math.min(1, dwell, 1 - closing) : 0
    },
    get ready() {
      return !!current && dwell >= 1 && !closing
    },
    get progress() {
      return Math.min(1, (car.X - origin) / (stopCenter(busStops.at(-1)) - origin))
    },
    get phase() {
      if (!current) return 'Lintas'
      if (closing) return 'Pintu menutup'
      if (dwell < 1) return 'Pintu membuka'
      if (dwell < 3.5) return 'Penumpang turun'
      if (!next) return 'Halte akhir'
      if (dwell < 6.5) return 'Penumpang naik'
      return role === 'driver'
        ? 'Tahan Maju / W'
        : 'Berangkat dalam ' + Math.ceil(Math.max(0, dwellTime - dwell)) + ' dtk'
    },
    start(stop, mode) {
      if (
        role ||
        !busStops.includes(stop) ||
        stop === busStops.at(-1) ||
        !['driver', 'passenger'].includes(mode)
      )
        return false
      arrive(stop)
      origin = car.X
      role = mode
      return true
    },
    wait(stop) {
      if (role || !busStops.includes(stop) || stop === busStops.at(-1) || stop === current) return false
      // A wait advances the service to the selected stop without moving the player.
      arrive(stop)
      return true
    },
    board(stop) {
      if (role || !this.ready || stop !== current || !next) return false
      role = 'passenger'
      origin = car.X
      return true
    },
    change() {
      if (role) role = role === 'driver' ? 'passenger' : 'driver'
    },
    get lastStop() {
      return current ?? busStops[busStops.indexOf(next) - 1]
    },
    // Explicit menu reset. The bus stays in traffic and resumes automatic service.
    returnToStop() {
      if (!role) return null
      role = null
      return this.lastStop
    },
    leave() {
      if (!role || !this.ready) return false
      role = null
      return true
    },
    advance(dt, input, room, waiting = false) {
      const manual = role === 'driver'
      if (current) {
        dwell += dt
        if (role && (!next || (waiting && !closing))) return
        const hold = !role && waiting ? 20 : dwellTime
        if (closing || (dwell >= hold && (!manual || input > 0))) {
          closing += dt
          if (closing >= 1) {
            current = null
            closing = dwell = 0
          }
        }
        return
      }
      const distance = Math.min(room, next ? stopCenter(next) - car.X : Infinity)
      const acceleration = manual ? (input > 0 ? 1.75 : input < 0 ? 3.6 * input : -0.38) : 1.55
      speed = Math.min(
        maxSpeed,
        Math.max(0, speed + dt * acceleration),
        Math.sqrt(5.6 * Math.max(0, distance)),
      )
      car.X += Math.min(speed * dt, Math.max(0, distance))
      if (next && stopCenter(next) - car.X < 0.001) arrive(next)
      if (!role && car.X > 962) {
        car.X = -1075
        next = busStops[0]
      }
    },
  }
}
