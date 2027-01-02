// Illustrative Solo time, not measured traffic counts. Interpolate between
// shoulders so changing the clock rate never scales vehicle speeds or signals.
const curve = [
  [0, 0],
  [240, 0],
  [300, 0.18],
  [390, 1],
  [540, 1],
  [630, 0.5],
  [840, 0.5],
  [960, 1],
  [1080, 1],
  [1170, 0.5],
  [1260, 0.24],
  [1380, 0],
  [1440, 0],
]

export function demandAt(minute) {
  for (let i = 1; i < curve.length; i++) {
    const [end, high] = curve[i]
    if (minute < end) {
      const [start, low] = curve[i - 1]
      return low + ((high - low) * (minute - start)) / (end - start)
    }
  }
  return 0
}

export function flowLabel(value) {
  return value === 1 ? 'Jam sibuk' : value >= 0.7 ? 'Ramai' : value >= 0.3 ? 'Sedang' : 'Sepi'
}

// Reuse the 6F fleet. Priority within each lane alternates near and far
// starting positions. Even at midnight keep both directions and both turns.
function rank(cars, minimum, stride = 1) {
  // Main lanes are created west to east. Take every nth car first so
  // low demand still covers the length of the avenue.
  if (stride > 1)
    cars = Array.from({ length: stride }, (_, i) => cars.filter((c, j) => j % stride === i)).flat()
  cars.forEach((car, i) => {
    car.demand = i < minimum ? 0 : (i - minimum + 0.5) / (cars.length - minimum)
  })
}

// Only ordinary cars and motorcycles take part. Keep public transport,
// the player, work vehicles and becak services independent of demand.
function configureFleet(traffic, minute) {
  const pool = traffic.filter((c) => c.lampKind === 'car' || c.lampKind === 'bike')
  const main = pool.filter((c) => !c.feeder)
  const north = pool.filter((c) => c.feeder && !c.right)
  rank(
    main.filter((c) => c.spd < 0),
    2,
    3,
  )
  rank(
    main.filter((c) => c.spd > 0 && c.lampKind === 'bike'),
    2,
    4,
  )
  rank(
    main.filter((c) => c.spd > 0 && c.lampKind === 'car'),
    4,
    4,
  )
  rank(north, 2)
  rank(
    pool.filter((c) => c.right),
    1,
  )
  const value = demandAt(minute)
  for (const c of pool) {
    if (c.demand <= value) continue
    if (c.branch) c.branch = null
    rest(c)
  }
}

function rest(car) {
  car.pass = null
  car.returnIn = Infinity
  car.g.visible = false
}

// Reintroduce one vehicle at a time, upstream and beyond draw distance.
// Check both ends of the gap, including the longer footprint of a BST.
const eastbound = [-104, -192, -362, -452, -590, -724, -866, -1035]
const westbound = [587, 684, 782, 880, 920]
function enter(car, traffic, world, x, z, parked) {
  for (const X of car.spd > 0 ? eastbound : westbound) {
    const [u, v] = world.mainAt(X, car.offset)
    if (
      Math.hypot(x - u, z - v) < 235 ||
      (parked && Math.hypot(parked.x - u, parked.z - v) < parked.half + 14)
    )
      continue
    if (
      traffic.some(
        (c) =>
          !c.returnIn &&
          !c.branch &&
          (Math.abs(c.offset - car.offset) < 1.6 || c.change) &&
          Math.abs(c.X - X) < car.half + c.half + 24,
      )
    )
      continue
    car.X = X
    car.lamps = null
    car.returnIn = 0
    return true
  }
  return false
}

export function trafficDemand(traffic, world, minute) {
  configureFleet(traffic, minute)
  let next = 0,
    release = 0,
    value = demandAt(minute)
  return {
    get value() {
      return value
    },
    update(dt, minute, x, z, parked) {
      if (!(dt > 0)) return
      next -= dt
      release -= dt
      if (next > 0) return
      next = 0.5
      value = demandAt(minute)
      for (const c of traffic) {
        if (c.demand === undefined) continue
        if (c.demand > value) {
          // Vehicles already on a side road finish their entire manoeuvre.
          // Keep the entire linked corridor active until the last junction
          // is clear, even when a tail is beyond the camera draw distance.
          if (c.returnIn === Infinity || c.change) continue
          if (c.feeder) {
            if (c.returnIn) rest(c)
          } else if (
            !c.g.visible &&
            (c.X < 108 || c.X > 402) &&
            Math.abs(c.X - x) > 235 &&
            (c.lamps?.speed ?? 0) > 1 &&
            !world.lights.crossings.some((s) => Math.abs(c.X - s.X) < 26)
          )
            rest(c)
        } else if (c.returnIn === Infinity && release <= 0) {
          // Branch entries still use their own existing 6F clearance checks.
          if (c.feeder) c.returnIn = 0.1
          else if (!enter(c, traffic, world, x, z, parked)) continue
          release = 1.5
        }
      }
    },
  }
}
