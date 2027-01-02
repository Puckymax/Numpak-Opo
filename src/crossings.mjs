// X is the centreline's east coordinate. Distances along its tangent are in metres.
export function makeCrossing(junction, mainAt, index, south = 8.1) {
  const X = junction - 8
  const [x, z, a, b] = mainAt(X)
  const at = (d, s) => [x + a * d - b * s, z + b * d + a * s, a, b]
  const walkers = [-1, 1, -1].map((dir, i) => ({
    dir,
    d: (i - 1) * 0.94,
    s: dir > 0 ? -8.1 : south,
    speed: [1.65, 1.37, 1.89][i],
    walking: false,
  }))
  // Stagger the approaches. Ngarsopuro opens mid-crossing.
  let elapsed = junction === 212 ? 27 : (index * 3) % 19
  if (junction === 212) for (const p of walkers) p.s += p.dir * 5 * p.speed
  let extension = 0
  const crossing = {
    X,
    at,
    walkers,
    trainWaiting: false,
    get greenExtension() {
      return extension
    },
    get inProgress() {
      return walkers.some((p) => p.s > -8.1 && p.s < south)
    },
    get light() {
      return elapsed < 17 ? 0 : elapsed < 20 ? 1 : 2
    },
    update(dt, traffic, px, pz, radius) {
      if (crossing.inbound?.extend && elapsed >= 16 && elapsed < 17 && extension < 7) {
        const extra = Math.min(dt, 7 - extension)
        elapsed += dt - extra
        extension += extra
      } else elapsed += dt
      const occupied = traffic.some(
        (car) =>
          !car.branch &&
          !car.returnIn &&
          !(car.depart && car.offset === -1000) &&
          Math.abs(car.X - X) / a < car.half + 1.8,
      )
      const dx = px - x,
        dz = pz - z
      const along = dx * a + dz * b,
        side = dz * a - dx * b
      const hold =
        crossing.trainWaiting ||
        occupied ||
        (radius !== null && Math.abs(along) < radius + 1.75 && side > -8 - radius && side < south + radius)
      if (elapsed >= 22 && hold) elapsed -= dt
      let done = true
      for (const p of walkers) {
        const limit = p.dir > 0 ? south : 8.1
        p.walking = elapsed >= 22 && !hold && p.dir * p.s < limit
        if (p.walking) p.s = p.dir * Math.min(limit, p.dir * p.s + dt * p.speed)
        if (p.dir * p.s < limit) done = false
      }
      const ready = done && elapsed >= 35
      if (crossing.branch?.update(dt, ready && !hold, crossing.light, traffic, px, pz, radius)) return
      if (ready && !(crossing.branch && hold)) {
        elapsed = extension = 0
        for (const p of walkers) {
          p.dir *= -1
          p.walking = false
        }
      }
    },
    // Drivers already beyond the stop line must clear the crossing.
    distance(car, room = Infinity) {
      const approach = (X - car.X) * Math.sign(car.spd)
      const line = approach - (car.half + 3.6) * a - (crossing.branch && car.spd < 0 ? 12 : 0)
      if (line < -0.001) return Infinity
      if (car.spd > 0 && crossing.outbound?.blocked(car.offset)) return Math.max(0, line)
      // Keep the rear bumper beyond the far edge, even on green. Both room
      // and approach are in map X units, while vehicle lengths are metres.
      const exit = approach + (car.half + 2) * a + (crossing.branch && car.spd > 0 ? 16 : 0)
      // On amber, commit only if the measured speed leaves too little
      // distance for reaction and braking, and the entire exit is clear.
      const speed = car.lamps?.speed ?? 0
      const committed =
        crossing.branch && crossing.light === 1 && speed > 1 && line < speed * 0.45 + (speed * speed) / 6.4
      return (crossing.light && !committed) || room < exit ? Math.max(0, line) : Infinity
    },
    blocks(px, pz, r) {
      if (crossing.branch?.blocks(px, pz, r)) return true
      if (Math.abs(px - x) > 12) return false
      const dx = px - x,
        dz = pz - z
      return walkers.some(
        (p) => (dx * a + dz * b - p.d) ** 2 + (dz * a - dx * b - p.s) ** 2 < (r + 0.38) ** 2,
      )
    },
  }
  return crossing
}
