// Fixed simulated work pads, away from the carriageways. Keep plan 1 IDs,
// targets and prices stable because completed contracts live in wallet v2.
export const contracts = [
  {
    id: 0,
    site: 'Kartasura',
    material: 'Pasir',
    x: -8235,
    z: -1530,
    loads: 2,
    source: 0.86,
    bin: -0.92,
    base: 40000,
    limit: 40,
  },
  {
    id: 1,
    site: 'Solo Baru',
    material: 'Tanah merah',
    x: -50,
    z: 3800,
    loads: 3,
    source: -0.99,
    bin: 0.88,
    base: 55000,
    limit: 55,
  },
  {
    id: 2,
    site: 'Nguter',
    material: 'Kerikil',
    x: 6310,
    z: 19185,
    loads: 4,
    source: 1.14,
    bin: -1.09,
    base: 70000,
    limit: 70,
  },
]
export const low = -0.224,
  high = 0.48,
  clearance = 0.36,
  reach = 0.095
export const actionTime = 0.85

export function wages(job, seconds, misses) {
  const accuracy = misses === 0 ? 10000 : 0
  const timely = seconds <= job.limit ? 10000 : 0
  const volume = job.loads * 5000
  return {
    kind: 'operator',
    plan: 1,
    job: job.id,
    loads: job.loads,
    seconds,
    misses,
    base: job.base,
    volume,
    accuracy,
    timely,
    total: job.base + volume + accuracy + timely,
    stars: 3 + Number(accuracy > 0) + Number(timely > 0),
  }
}

export function validOperatorReceipt(item) {
  const { job, seconds, misses } = item
  if (![job, seconds, misses].every((n) => Number.isSafeInteger(n) && n >= 0) || !contracts[job]) return false
  const contract = contracts[job]
  if (seconds < Math.ceil(2 * actionTime * contract.loads)) return false
  return Object.entries(wages(contract, seconds, misses)).every(([k, v]) => item[k] === v)
}

// Same slew axis as the excavator. Positive yaw is to the driver's left.
export function padPoint(yaw, radius = 5.05) {
  return [0.36 * Math.cos(yaw) - radius * Math.sin(yaw), -0.36 * Math.sin(yaw) - radius * Math.cos(yaw)]
}
export function guidance(c) {
  const target = c.full ? c.job.bin : c.job.source
  const delta = target - c.yaw
  if (c.motion) return { key: '', label: c.full ? 'Menuang…' : 'Menggali…' }
  if (c.lift < clearance && (c.full || Math.abs(delta) > reach)) return { key: 'j', label: 'Angkat lengan' }
  if (Math.abs(delta) > reach)
    return { key: delta > 0 ? 'q' : 'e', label: delta > 0 ? 'Putar ke kiri' : 'Putar ke kanan' }
  if (!c.full && c.lift > -0.17) return { key: 'k', label: 'Turunkan ke tumpukan' }
  return { key: 'b', label: c.full ? 'Tuang ke bak' : 'Gali material' }
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export function operatorService(account) {
  let current = null
  function start(job) {
    if (current || !job || contracts[job.id] !== job) return false
    current = { job, yaw: 0, lift: high, full: false, motion: 0, time: 0, loads: 0, misses: 0 }
    return true
  }
  function action() {
    if (!current || current.motion) return false
    if (guidance(current).key !== 'b') {
      current.misses++
      return false
    }
    current.motion = actionTime
    return true
  }
  function advance(dt, slew, lift) {
    const c = current
    if (!c || !(dt > 0) || !Number.isFinite(dt)) return
    c.time += dt
    if (c.motion) {
      c.motion = Math.max(0, c.motion - dt)
      if (c.motion > 1e-8) return
      c.motion = 0
      c.full = !c.full
      if (!c.full && ++c.loads === c.job.loads) {
        const slip = wages(c.job, Math.ceil(c.time), c.misses)
        current = null
        account.credit(slip)
        return slip
      }
      return
    }
    const { source, bin } = c.job
    // End stops aid fine positioning on touch screens. A low bucket must
    // clear the heap and the container rim before slewing across the pad.
    if (c.lift >= clearance) c.yaw = clamp(c.yaw + slew * dt, Math.min(source, bin), Math.max(source, bin))
    const floor = !c.full && Math.abs(c.yaw - source) <= reach ? low : Math.min(c.lift, clearance)
    c.lift = clamp(c.lift + lift * dt * 0.64, floor, high)
  }
  return {
    get current() {
      return current
    },
    start,
    advance,
    action,
    cancel() {
      current = null
    },
  }
}
