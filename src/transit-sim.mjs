import { railContracts, railDuty } from './rail-duty.mjs'
import { quote, wallet, meter, rupiah } from './economy.mjs'
// Service points use the same east coordinate as the map shortcuts.
export const routes = [
  ['Sriwedari', -729, 'Radya Pustaka', -595],
  ['Radya Pustaka', -595, 'Danar Hadi', -394],
  ['Ngarsopuro', 148, 'Pasar Pon', 264],
  ['Pasar Pon', 264, 'Masdon Library', 431],
]

const longer = [
  ['Danar Hadi', -394],
  ['Ngarsopuro', 148],
  ['Masdon Library', 431],
  ['Gladag', 850],
]
const names = [
  'Bu Sari',
  'Pak Darto',
  'Mbak Rini',
  'Mas Bayu',
  'Bu Ratna',
  'Pak Joko',
  'Mbak Dewi',
  'Mas Arif',
]

export function service(mainAt, storage) {
  const points = routes.map(([name, X, end, Y]) => ({
    name,
    X,
    Y,
    end,
    start: mainAt(X, -2.05),
    finish: mainAt(Y, -2.05),
    curb: mainAt(X, -8.1),
    ready: 0,
  }))
  const jobs = [...points, ...points].map((point, id) => {
    const [end, Y] = longer[id - points.length] ?? [point.end, point.Y]
    return { id, point, end, Y, finish: mainAt(Y, -2.05), passenger: names[id], ...quote(mainAt, point.X, Y) }
  })
  const account = wallet(jobs, storage)
  let ride = null,
    current = null,
    quality = null
  function start(job, time) {
    if (ride || !jobs.includes(job) || job.point.ready > time) return false
    ride = job.point
    current = job
    quality = meter(job)
    return true
  }
  function cancel() {
    ride = current = quality = null
  }
  function status(x, z, time) {
    const distance = ([u, v]) => Math.hypot(x - u, z - v)
    let target = ride
    if (!ride)
      for (const p of points) {
        if (time >= p.ready && (!target || distance(p.start) < distance(target.start))) target = p
      }
    const count = account.data.count
    if (!target) return { count, distance: Infinity }
    const job = current ?? jobs[points.indexOf(target)]
    const at = ride ? job.finish : target.start
    return { count, target, job, at, distance: distance(at), label: ride ? job.end : target.name }
  }
  return {
    points,
    jobs,
    account,
    start,
    cancel,
    get current() {
      return current
    },
    move(meters) {
      quality?.move(meters)
    },
    impact(speed, time) {
      quality?.impact(speed, time)
    },
    status,
    get ride() {
      return ride
    },
    act(x, z, speed, time) {
      const { job, distance } = status(x, z, time)
      if (distance > 8) return 'Dekati penanda hingga 8 m'
      if (Math.abs(speed) > 0.15) return 'Berhenti dulu untuk melayani penumpang'
      if (!ride) {
        start(job, time)
        return job.passenger + ' • Ke ' + job.end + ' • ' + rupiah(job.price)
      }
      ride.ready = time + 40
      const receipt = quality.receipt()
      cancel()
      account.credit(receipt)
      return 'Perjalanan selesai • +' + rupiah(receipt.price + receipt.tip)
    },
  }
}

// Arc length keeps the spacing of axles and coaches constant around bends.
export function track(points) {
  let length = 0
  const segments = points.slice(1).map(([u, v], i) => {
    const [x, z] = points[i]
    const l = Math.hypot(u - x, v - z)
    length += l
    return { x, z, a: (u - x) / l, b: (v - z) / l, start: length - l, end: length }
  })
  function at(s) {
    let lo = 0, hi = segments.length - 1
    while (lo < hi) {
      const i = (lo + hi) >> 1
      if (segments[i].end < s) lo = i + 1
      else hi = i
    }
    const { x, z, a, b, start } = segments[lo]
    return [x + a * (s - start), z + b * (s - start)]
  }
  function project(x, z) {
    let s = 0,
      distance = Infinity
    for (const r of segments) {
      const d = Math.min(r.end - r.start, Math.max(0, (x - r.x) * r.a + (z - r.z) * r.b))
      const gap = (x - r.x - d * r.a) ** 2 + (z - r.z - d * r.b) ** 2
      if (gap < distance) {
        distance = gap
        s = r.start + d
      }
    }
    return { s, distance: Math.sqrt(distance) }
  }
  return { length, at, project }
}

export const coachPitch = 17,
  trainLength = 3 * coachPitch

// The simulated stopping positions are keyed to the east coordinate of the leading cab.
// Use straight stretches with room for all three carriages between crossings.
export const platforms = [
  ['Purwosari', -2614.5],
  ['Sriwedari', -717],
  ['Danar Hadi', -406],
  ['Ngarsopuro', 153],
  ['Pasar Pon', 274],
  ['Gladag', 850],
  ['Solo Kota', 1816],
]
export const atPlatform = (x) => platforms.some(([, end]) => x >= end - 58 && x <= end + 6)
export function stationsOn(rail) {
  return platforms.map(([name, x]) => {
    let lo = 0,
      hi = rail.length
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2
      if (rail.at(mid)[0] < x) lo = mid
      else hi = mid
    }
    return { name, x, s: hi }
  })
}

// The legacy binary search assumes increasing east coordinates, which only
// holds for the Solo section. Use distance along the line beyond Sangkrah.
export function bataraNetwork(points, extension) {
  const solo = track(points)
  const rail = track([...points, ...extension.route.slice(1)])
  const city = stationsOn(solo)
  const south = extension.stations.map(({ name, distance, outline }) => {
    const s = solo.length + distance + trainLength / 2
    return { name, s, outline, x: rail.at(s)[0] }
  })
  const out = [city[0], city.at(-1), ...south]
  const plans = { city, out, back: [...out].reverse() }
  return { rail, stations: [...city, ...south], plans, cityEnd: solo.length }
}

export const exchangeTime = 8
export function trainMotion(rail, crossings, initial, city = [], network) {
  const plans = network?.plans ?? { city }
  let duty = null, closeRequested = false, powerHeld = false
  let stations = city, route = 'city', direction = 1, returning = false, start = city[0]
  function use(key) {
    stations = plans[key]
    route = key
    direction = key === 'back' ? -1 : 1
  }
  // Keep the world-space consist fixed. The active cab changes ends, but
  // the positive end, platform side and passenger door indices never flip.
  const nose = () => front - (direction < 0 ? trainLength : 0)
  let front = initial,
    speed = 9,
    role = null,
    dwell = 0,
    closing = 0,
    current = null,
    traction = 0
  let next = stations.find((p) => p.s > front)
  // The south approach crosses the track east of the zebra. Reserve it
  // separately so the nose stops before the car, in either direction.
  const gates = crossings.flatMap(c => c.branch?.right ? [c,c.branch.right.gate] : [c]).map((c) => {
    const [x, z] = c.at(0, 7)
    return { c, s: rail.project(x, z).s }
  })
  function arrive(station) {
    powerHeld = false
    duty?.arrive()
    front = station.s
    speed = traction = dwell = closing = 0
    current = station
    next = stations[stations.indexOf(current) + 1]
  }
  return {
    plans,
    get duty() { return duty },
    startDuty(code) {
      if (!Object.hasOwn(railContracts,code)) return false
      const {route, round, legs} = railContracts[code]
      if (plans[route]?.length !== legs / (round ? 2 : 1) + 1 || (round && (!plans.out || !plans.back))) return false
      if (!this.board(0, 'driver', route, round)) return false
      duty = railDuty(code)
      return true
    },
    cancelDuty() {
      if (!duty) return false
      duty = null
      powerHeld = false
      closeRequested = false
      return true
    },
    get powerHeld() { return powerHeld },
    togglePower() {
      if (!duty || current || (!powerHeld && speed === 0)) return false
      powerHeld = !powerHeld
      return true
    },
    releasePower() { powerHeld = false },
    get readyToClose() { return !!(duty && current && next && dwell >= exchangeTime && !closing && !closeRequested) },
    closeDoors() {
      if (!this.readyToClose) return false
      closeRequested = true
      return true
    },
    finishDuty(account) {
      if (!duty || next || returning || !current || dwell < 4.5) return null
      const slip = duty.receipt()
      if (!slip) return null
      duty = null
      account.credit(slip)
      return slip
    },
    get stations() { return stations },
    get route() { return route },
    get direction() { return direction },
    get nose() { return nose() },
    get destination() { return stations.at(-1) },
    get willReturn() { return returning },
    get progress() {
      const span = this.destination.s - start.s
      return span ? Math.max(0, Math.min(1, (front - start.s) / span)) : 1
    },
    get front() {
      return front
    },
    get speed() {
      return speed
    },
    get role() {
      return role
    },
    get current() {
      return current
    },
    get next() {
      return next
    },
    get remaining() {
      return next ? (next.s - front) * direction : 0
    },
    get dwell() {
      return dwell
    },
    get door() {
      return current ? Math.min(1, dwell, 1 - closing) : 0
    },
    get traction() {
      return traction
    },
    get closing() {
      return closing > 0
    },
    get canLeave() {
      return !!current && dwell >= 1 && !closing
    },
    get phase() {
      if (!current) return 'Lintas'
      if (closing) return 'Pintu menutup'
      if (dwell < 1) return 'Pintu membuka'
      if (dwell < 4.5) return 'Penumpang turun'
      if (!next) return returning ? 'Bersiap balik arah' : 'Stasiun akhir'
      if (dwell < exchangeTime) return 'Penumpang naik'
      if (duty) return 'Tutup pintu • K'
      return role === 'driver' ? 'Tahan Maju / W' : 'Siap berangkat'
    },
    board(index, mode, key = 'city', roundTrip = false) {
      if (role || !plans[key]?.[index + 1] || !plans[key][index] || !['driver', 'passenger'].includes(mode))
        return false
      use(key)
      start = stations[index]
      returning = roundTrip && route !== 'city'
      role = mode
      arrive(stations[index])
      return true
    },
    // Boarding from the platform must never relocate the train or replay the exchange.
    boardAt(station) {
      if (role || !next || current !== station || !this.canLeave) return false
      start = station
      role = 'passenger'
      return true
    },
    // Explicit wait skips to the next approach. An arriving train keeps its actual position.
    waitAt(station, key = route) {
      const stops = plans[key]
      if (role || !stops?.includes(station) || station === stops.at(-1)) return false
      if (route === key && current === station) return false
      if (route === key && next === station && this.remaining < 60) return true
      use(key)
      returning = false
      current = null
      next = station
      front = station.s - 36 * direction
      speed = 7
      traction = closing = dwell = 0
      return true
    },
    switchRole() {
      if (role && !duty) role = role === 'driver' ? 'passenger' : 'driver'
    },
    leave() {
      if (!role || duty || !this.canLeave) return false
      role = null
      returning = false
      return true
    },
    blocks(x, z, r) {
      const p = rail.project(x, z)
      return p.distance < r + 1.48 && p.s > front - trainLength - r && p.s < front + r
    },
    advance(dt, x, z, r, control = 0, waitingAt = null) {
      if (control < 0) powerHeld = false
      if (powerHeld) control = 1
      if (duty && (next || returning || !current || dwell < 4.5)) duty.update(dt, speed, control)
      let room = next ? (next.s - front) * direction : Infinity
      if (!role) {
        const player = rail.project(x, z)
        const ahead = (player.s - nose()) * direction
        if (player.distance < r + 1.65 && ahead >= 0)
          room = Math.min(room, Math.max(0, ahead - r - 1))
      }
      for (const { c, s } of gates) {
        const gap = (s - nose()) * direction
        const near = gap < Math.max(43, (speed * speed) / 5 + 6) && gap > -trainLength - 4
        c.trainWaiting = near && !c.inProgress && (gap <= 4 || (!current && speed > 0 && gap < room + 4))
        if (near && c.inProgress && gap >= 0) room = Math.min(room, Math.max(0, gap - 4))
      }
      const manual = role === 'driver'
      if (current) {
        dwell += dt
        if (!next && route !== 'city' && (returning || !role) && dwell >= 12) {
          use(direction > 0 ? 'back' : 'out')
          start = current
          returning = false
          next = stations[1]
          // The doors stay open while the crew changes ends.
          dwell = 4.5
          return
        }
        // Closing takes a full second and cannot be interrupted by throttle.
        if (
          closing || closeRequested ||
          (!duty && dwell >= exchangeTime &&
            (next || (!role && route === 'city')) &&
            (manual ? control > 0 : dwell >= (!role && waitingAt === current ? 24 : 10)))
        ) {
          closeRequested = false
          closing += dt
          if (closing >= 1) {
            current = null
            closing = dwell = 0
          }
        }
        return
      }
      const limit = role ? 13.33 : 9
      const acceleration = manual ? (control > 0 ? 1.55 : control < 0 ? control * 2.3 : -0.12) : 1.45
      const safeSpeed = Math.sqrt(5 * room)
      const before = speed
      speed = Math.min(limit, safeSpeed, Math.max(0, speed + dt * acceleration))
      traction = speed < before ? -1 : speed > before ? 1 : 0
      front += direction * Math.min(room, speed * dt)
      if (next && this.remaining < 1e-5) arrive(next)
      if (route === 'city' && front > (network?.cityEnd ?? rail.length) + trainLength + 135) {
        front = -35
        next = stations[0]
      }
    },
  }
}
