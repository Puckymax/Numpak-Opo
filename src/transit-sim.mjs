// Service points use the same east coordinate as the map shortcuts.
export const routes = [
  ['Sriwedari', -729, 'Radya Pustaka', -595],
  ['Radya Pustaka', -595, 'Danar Hadi', -394],
  ['Ngarsopuro', 148, 'Pasar Pon', 264],
  ['Pasar Pon', 264, 'Masdon Library', 431],
]

export function service(mainAt) {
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
  let ride = null,
    count = 0
  function status(x, z, time) {
    const distance = ([u, v]) => Math.hypot(x - u, z - v)
    let target = ride
    if (!ride)
      for (const p of points) {
        if (time >= p.ready && (!target || distance(p.start) < distance(target.start))) target = p
      }
    if (!target) return { count, distance: Infinity }
    const at = ride ? target.finish : target.start
    return { count, target, at, distance: distance(at), label: ride ? target.end : target.name }
  }
  return {
    points,
    status,
    get ride() {
      return ride
    },
    cancel() {
      ride = null
    },
    act(x, z, speed, time) {
      const { target, distance } = status(x, z, time)
      if (distance > 8) return 'Dekati penanda hingga 8 m'
      if (Math.abs(speed) > 0.15) return 'Berhenti dulu untuk melayani penumpang'
      if (!ride) {
        ride = target
        return 'Penumpang naik • Ke ' + ride.end
      }
      ride.ready = time + 40
      ride = null
      count++
      return 'Penumpang turun • ' + count + ' perjalanan selesai'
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
    const { x, z, a, b, start } = segments.find((r) => r.end >= s) ?? segments.at(-1)
    return [x + a * (s - start), z + b * (s - start)]
  }
  function project(x, z) {
    let s = 0,
      distance = Infinity
    for (const r of segments) {
      const d = Math.min(r.end - r.start, Math.max(0, (x - r.x) * r.a + (z - r.z) * r.b))
      const gap = Math.hypot(x - r.x - d * r.a, z - r.z - d * r.b)
      if (gap < distance) {
        distance = gap
        s = r.start + d
      }
    }
    return { s, distance }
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

export const exchangeTime = 8
export function trainMotion(rail, crossings, initial, stations = []) {
  let front = initial,
    speed = 9,
    role = null,
    dwell = 0,
    closing = 0,
    current = null,
    traction = 0
  let next = stations.find((p) => p.s > front)
  const gates = crossings.map((c) => {
    const [x, z] = c.at(0, 7)
    return { c, s: rail.project(x, z).s }
  })
  function arrive(station) {
    front = station.s
    speed = traction = dwell = closing = 0
    current = station
    next = stations[stations.indexOf(current) + 1]
  }
  return {
    stations,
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
      return next ? next.s - front : 0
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
      if (!next) return 'Stasiun akhir'
      if (dwell < exchangeTime) return 'Penumpang naik'
      return role === 'driver' ? 'Tahan Maju / W' : 'Siap berangkat'
    },
    board(index, mode) {
      if (role || !stations[index + 1] || !stations[index] || !['driver', 'passenger'].includes(mode))
        return false
      role = mode
      arrive(stations[index])
      return true
    },
    // Boarding from the platform must never relocate the train or replay the exchange.
    boardAt(station) {
      if (role || !next || current !== station || !this.canLeave) return false
      role = 'passenger'
      return true
    },
    // Explicit wait skips to the next approach. An arriving train keeps its actual position.
    waitAt(station) {
      if (role || !stations.includes(station) || station === stations.at(-1)) return false
      if (current === station) return false
      if (next === station && station.s - front < 60) return true
      current = null
      next = station
      front = station.s - 36
      speed = 7
      traction = closing = dwell = 0
      return true
    },
    switchRole() {
      if (role) role = role === 'driver' ? 'passenger' : 'driver'
    },
    leave() {
      if (!role || !this.canLeave) return false
      role = null
      return true
    },
    blocks(x, z, r) {
      const p = rail.project(x, z)
      return p.distance < r + 1.48 && p.s > front - trainLength - r && p.s < front + r
    },
    advance(dt, x, z, r, control = 0, waitingAt = null) {
      let room = next ? next.s - front : Infinity
      if (!role) {
        const player = rail.project(x, z)
        if (player.distance < r + 1.65 && player.s >= front)
          room = Math.min(room, Math.max(0, player.s - front - r - 1))
      }
      for (const { c, s } of gates) {
        const gap = s - front
        const near = gap < Math.max(43, (speed * speed) / 5 + 6) && gap > -trainLength - 4
        c.trainWaiting = near && !c.inProgress && (gap <= 4 || (!current && speed > 0 && gap < room + 4))
        if (near && c.inProgress && gap >= 0) room = Math.min(room, Math.max(0, gap - 4))
      }
      const manual = role === 'driver'
      if (current) {
        dwell += dt
        // Closing takes a full second and cannot be interrupted by throttle.
        if (
          closing ||
          (dwell >= exchangeTime &&
            (next || !role) &&
            (manual ? control > 0 : dwell >= (!role && waitingAt === current ? 24 : 10)))
        ) {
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
      front += Math.min(room, speed * dt)
      if (next && next.s - front < 1e-5) arrive(next)
      if (front > rail.length + trainLength + 135) {
        front = -35
        next = stations[0]
      }
    },
  }
}
