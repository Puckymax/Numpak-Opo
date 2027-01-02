import { balapanLocal, balapanPoint, onBalapanApron } from './map.mjs'
import { clearance, footRadius, parkingEntry } from './foot.mjs'
import { busLane, curb, doorRange } from './bus-sim.mjs'

// Guide the central walk to platform 1. Keep this visit separate from
// Batara Kresna, whose nearest boarding stairs are across town.
function balapanVisit(x, z) {
  if (onBalapanApron(x, z)) return [[x, z], 'Peron 1 Balapan', true]
  const [along, across] = balapanLocal(x, z)
  if (Math.abs(along) > 4 || across <= -23.8 || across > 25) return null
  if (across > 10) return [balapanPoint(0, 9), 'Masuk Balapan']
  if (across > -2) return [balapanPoint(0, -3), 'Aula Balapan']
  if (across > -14) return [balapanPoint(0, -15), 'Gerbang peron']
  return [balapanPoint(0, -25.6), 'Peron 1 Balapan']
}

// Bearings point to a boarding location. They are not a route or a crossing signal.
export function transferGuide({ stops, waitingPoints, berthFree, ranks, mainAt, platforms }) {
  const departures = stops.slice(0, -1)
  const origins = platforms.at(-1)?.station?.outline ? platforms : platforms.slice(0,-1)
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
    const visit = mode === 'rail' && balapanVisit(x, z)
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
    } else if (visit) {
      consider(...visit)
    } else {
      for (const platform of origins) {
        const p = platform.sample(x, z)
        const boarding = p.deck || p.steps
        // The two wings obstruct a direct bearing from the Purwosari forecourt.
        // Follow the centre passage before pointing to the nearer staircase.
        if (p.station.name === 'Purwosari' && Math.abs(x + 2640) < 25 && z > -942 && z < -850) {
          if (z > -912) consider([-2640, -914], 'Masuk Purwosari')
          else consider([-2640, -944], 'Lorong Purwosari')
          continue
        }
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

// A free spot behind a vehicle is not reachable through it. Check the gap
// from the kerb to the bus side, including scooters narrower than the gap.
export function doorClear([x, z, a, b], parked) {
  if (!parked) return true
  const gap = busLane - curb - 1.22
  return parkingEntry(parked, x, z, -b * gap, a * gap, footRadius) === Infinity
}

export function busLanding(points, preferred, free, parked) {
  for (const door of [preferred, 1 - preferred]) {
    if (!doorClear(points[door], parked)) continue
    const point = landing(points[door], free)
    if (point) return point
  }
  return null
}

// Only explicit map/menu shortcuts may place the player beyond a blocked
// shelter. Ordinary stop requests must wait for a clear door instead.
export function shelterPoint(points, free, parked) {
  const safe = (x, z) => (!parked || clearance(parked, x, z) >= footRadius) && free(x, z)
  const point = busLanding(points, 0, safe, parked)
  if (point) return point
  for (const [i, [x, z, a, b]] of points.entries()) {
    const offset = i ? -5 : 5
    const beyond = landing([x + a * offset, z + b * offset, a, b], safe)
    if (beyond) return beyond
  }
  return null
}
