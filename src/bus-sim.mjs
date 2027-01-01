// Fictional one-way service. X is the bus centre, 2.9 m behind the front door.
export const busStops = [
  { name: 'Sriwedari', X: -901, key: 'sri' },
  { name: 'Radya Pustaka', X: -614, key: 'radya' },
  { name: 'Ngarsopuro', X: 132, key: 'ngar' },
  { name: 'Pasar Pon', X: 288, key: 'market' },
  { name: 'Gladag', X: 885, key: 'glad' },
]
export const busLane = -4.84
export const stopCenter = (stop) => stop.X - 2.9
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
    leave() {
      if (!role || !this.ready) return false
      role = null
      return true
    },
    advance(dt, input, room, waiting = false) {
      const manual = role === 'driver'
      if (current) {
        dwell += dt
        if (!next && role) return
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
