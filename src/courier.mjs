// Plan 1 locks IDs and lane lengths for old receipts. Distances follow the
// -2.05 m lane of Jl. Slamet Riyadi in 4E, rounded per leg at 5 m intervals.
export const routes = [
  ['Sekutu', 281, 'Kopi', ['Bobopod', 412, 137]],
  ['Kayu Manis', 134, 'Makan siang', ['Pasar Pon', 264, 135], ['Masdon Library', 442, 186]],
  ['Sami Luwes', -322, 'Belanjaan', ['Ngarsopuro', 148, 492], ['Gladag', 850, 734]],
  [
    'Gramedia',
    -492,
    'Buku',
    ['Danar Hadi', -393, 104],
    ['Ngarsopuro', 148, 566],
    ['Masdon Library', 442, 307],
  ],
].map(([from, X, goods, ...legs], id) => {
  const drops = legs.map(([name, X, meters]) => ({ name, X, meters }))
  const meters = drops.reduce((n, stop) => n + stop.meters, 0)
  const base = 5000 + 500 * Math.ceil(meters / 50)
  return { id, from, X, goods, drops, meters, base, maximum: base + 2000 * drops.length }
})

function pay(job, conditions) {
  const sum = conditions.reduce((n, value) => n + value, 0)
  const bonus = 20 * sum
  const stars = Math.max(1, Math.round(sum / (20 * conditions.length)))
  return { base: job.base, bonus, stars, total: job.base + bonus }
}

export function validCourierReceipt(item) {
  const { job, conditions } = item
  if (
    item.kind !== 'courier' ||
    item.plan !== 1 ||
    !Number.isSafeInteger(job) ||
    !routes[job] ||
    !Array.isArray(conditions) ||
    conditions.length !== routes[job].drops.length
  )
    return false
  // Parcels share a box. Later hand-offs cannot undo earlier damage.
  let previous = 100
  for (const value of conditions) {
    if (!Number.isInteger(value) || value < 0 || value > previous || value % 20 !== 0) return false
    previous = value
  }
  return Object.entries(pay(routes[job], conditions)).every(([key, value]) => item[key] === value)
}

export function courierService(mainAt, account) {
  const jobs = routes.map((job) => ({
    ...job,
    stops: [{ name: job.from, X: job.X }, ...job.drops].map((stop) => ({
      ...stop,
      at: mainAt(stop.X, -2.05),
    })),
  }))
  let current = null,
    index = 0,
    condition = 100,
    lastImpact = -Infinity,
    delivered = []
  function cancel() {
    current = null
    index = 0
    condition = 100
    delivered = []
    lastImpact = -Infinity
  }
  function status(x, z, speed) {
    if (!current) return null
    const { name, at, X } = current.stops[index]
    const distance = Math.hypot(at[0] - x, at[1] - z)
    const near = distance <= 8
    return {
      at,
      X,
      distance,
      near,
      ready: near && Math.abs(speed) <= 0.15,
      action: index ? 'Antar' : 'Ambil',
      label: name,
    }
  }
  return {
    jobs,
    status,
    cancel,
    get current() {
      return current
    },
    get onboard() {
      return index > 0
    },
    get index() {
      return index
    },
    get condition() {
      return condition
    },
    get delivered() {
      return [...delivered]
    },
    start(job) {
      if (current || !jobs.includes(job)) return false
      current = job
      return true
    },
    impact(speed, time) {
      if (!index || Math.abs(speed) < 2 || time - lastImpact < 2 || !condition) return false
      lastImpact = time
      condition -= 20
      return true
    },
    act(x, z, speed) {
      const target = status(x, z, speed)
      if (!target) return
      if (!target.near) return 'Dekati penanda hingga 8 m'
      if (!target.ready) return 'Berhenti dulu untuk serah terima'
      if (index) delivered.push(condition)
      index++
      if (index < current.stops.length) {
        const message =
          index === 1 ? current.drops.length + ' paket dimuat' : 'Paket ' + (index - 1) + ' diterima'
        return message + ' • Ke ' + current.stops[index].name
      }
      const slip = {
        kind: 'courier',
        plan: 1,
        job: current.id,
        conditions: delivered,
        ...pay(current, delivered),
      }
      cancel()
      account.credit(slip)
      return slip
    },
  }
}
