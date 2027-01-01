import { doorRange } from './bus-sim.mjs'

// Bearings point to a boarding location. They are not a route or a crossing signal.
export function transferGuide({ stops, waitingPoints, berthFree, ranks, mainAt, platforms }) {
  const departures = stops.slice(0, -1)
  const origins = platforms.slice(0, -1)
  return function guide(mode, x, z, yaw, here) {
    if (!mode) return null
    let at,
      name,
      reached = false,
      nearest = Infinity
    function consider(point, label, ready) {
      const d = Math.hypot(point[0] - x, point[1] - z)
      if (d < nearest) {
        nearest = d
        at = point
        name = label
        reached = ready
      }
    }
    if (mode === 'bus') {
      for (const stop of departures) {
        if (!berthFree(stop)) continue
        for (const point of waitingPoints(stop)) consider(point, 'Halte ' + stop.name)
      }
      reached = nearest < doorRange
    } else if (mode === 'cab') {
      for (const cab of ranks) {
        if (!cab.returnIn) consider(mainAt(cab.X, cab.offset - 1.3), 'Becak ' + cab.point.name)
      }
    } else {
      for (const platform of origins) {
        const p = platform.sample(x, z)
        const boarding = p.deck || p.steps
        consider(
          boarding ? platform.at(p.door) : p.target,
          (boarding ? 'Pintu ' : 'Tangga ') + p.station.name,
          p.nearDoor,
        )
      }
    }
    if (!at) return null
    if ((here.deck || here.steps) && (mode !== 'rail' || !origins.some((p) => p.station === here.station))) {
      at = here.exit
      name = 'Turun peron'
      reached = false
    }
    const dx = at[0] - x,
      dz = at[1] - z
    return { at, name, reached, metres: Math.ceil(Math.hypot(dx, dz)), angle: Math.atan2(dx, -dz) + yaw }
  }
}

// Prefer the door, then try the same kerb within the shelter's interaction zone.
export function landing([x, z, a, b], free) {
  for (const side of [0, -0.7, -1.4]) {
    for (const offset of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1]) {
      const u = x + a * offset - b * side,
        v = z + b * offset + a * side
      if (free(u, v)) return [u, v, Math.atan2(-a, -b)]
    }
  }
  return null
}

export function busLanding(points, preferred, free) {
  return landing(points[preferred], free) ?? landing(points[1 - preferred], free)
}
