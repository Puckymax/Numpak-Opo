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
export function trainMotion(rail, crossings, initial) {
  let front = initial,
    speed = 9
  const gates = crossings.map((c) => {
    const [x, z] = c.at(0, 7)
    return { c, s: rail.project(x, z).s }
  })
  return {
    get front() {
      return front
    },
    blocks(x, z, r) {
      const p = rail.project(x, z)
      return p.distance < r + 1.48 && p.s > front - trainLength - r && p.s < front + r
    },
    advance(dt, x, z, r) {
      const player = rail.project(x, z)
      let room = Infinity
      if (player.distance < r + 1.65 && player.s >= front) room = Math.max(0, player.s - front - r - 1)
      for (const { c, s } of gates) {
        const gap = s - front
        const near = gap < 43 && gap > -trainLength - 4
        c.trainWaiting = near && !c.inProgress
        if (near && c.inProgress && gap >= 0) room = Math.min(room, Math.max(0, gap - 4))
      }
      speed = Math.min(9, speed + dt * 1.5, Math.sqrt(5 * room))
      front += Math.min(room, speed * dt)
      // The entire consist is off the map during the timetable gap.
      if (front > rail.length + trainLength + 135) front = -35
    },
  }
}
