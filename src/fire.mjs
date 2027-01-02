// Fictional calls, water quantities and wages. Preserve plan 1 for saved wallets.
export const calls = [
  {
    name: 'Gerobak',
    area: 'Sriwedari',
    start: -925,
    X: -810,
    residents: 1,
    litres: 210,
    deadline: 35,
    base: 32000,
  },
  {
    name: 'Lapak kayu',
    area: 'Slamet Riyadi',
    start: -468,
    X: -202,
    residents: 2,
    litres: 330,
    deadline: 65,
    base: 47000,
  },
  { name: 'Kios', area: 'Gladag', start: 242, X: 638, residents: 2, litres: 540, deadline: 95, base: 62000 },
]
export const capacity = 360
const flow = 30
export function firePay(call, response, seconds) {
  const rescue = call.residents * 10000
  const rapid = response <= call.deadline ? 12000 : 0
  const swift = seconds <= call.deadline + 60 ? 6000 : 0
  return {
    base: call.base,
    rescue,
    rapid,
    swift,
    stars: 3 + Number(!!rapid) + Number(!!swift),
    total: call.base + rescue + rapid + swift,
  }
}

export function validFireReceipt(item) {
  if (item.kind !== 'fire' || item.plan !== 1 || !Number.isSafeInteger(item.job)) return false
  const call = calls[item.job]
  if (
    !call ||
    item.saved !== call.residents ||
    !Number.isSafeInteger(item.response) ||
    item.response < 0 ||
    !Number.isSafeInteger(item.seconds) ||
    item.seconds < item.response + call.litres / flow
  )
    return false
  return Object.entries(firePay(call, item.response, item.seconds)).every(([k, v]) => item[k] === v)
}

export function fireService(mainAt, account, clear = () => true) {
  // Keep the target on the kerb and the stopping circle in the eastbound lane.
  const kerb = (X) => {
    for (const dx of [0, 1, -1, 2, -2, 3, -3]) {
      const p = mainAt(X + dx, -8.15)
      if (clear(p[0], p[1])) return p
    }
    return mainAt(X, -7.55)
  }
  const jobs = calls.map((call, id) => ({
    ...call,
    id,
    at: mainAt(call.X - 8, -2.05),
    fire: kerb(call.X),
    people: [kerb(call.X - 6), kerb(call.X + 6)].slice(0, call.residents),
  }))
  let current = null
  function start(job) {
    if (current || !jobs.includes(job)) return false
    current = {
      job,
      phase: 'drive',
      time: 0,
      response: null,
      water: capacity,
      left: job.litres,
      saved: 0,
      pump: null,
      spraying: false,
      refilling: false,
    }
    return true
  }
  const distance = (x, z, at) => Math.hypot(x - at[0], z - at[1])
  function status(x, z, speed) {
    if (!current) return null
    const { job, phase, saved, refilling, pump } = current
    const at =
      phase === 'drive' ? job.at : phase === 'rescue' ? job.people[saved] : refilling ? pump : job.fire
    const meters = distance(x, z, at)
    const nearPump = pump && distance(x, z, pump) <= 6
    const ready =
      phase === 'drive'
        ? meters <= 8 && Math.abs(speed) <= 0.15
        : phase === 'rescue'
          ? meters <= 4
          : refilling
            ? nearPump
            : meters <= 18 && distance(x, z, pump) <= 22
    return { at, meters, ready, nearPump }
  }
  function deploy(x, z, speed) {
    if (current?.phase !== 'drive' || !status(x, z, speed).ready) return false
    current.pump = [x, z]
    current.phase = 'fire'
    current.response = Math.ceil(current.time)
    return true
  }
  function advance(dt, x, z, held, canSpray = true) {
    const c = current
    if (!c || dt <= 0) return
    c.time += dt
    c.spraying = false
    if (c.phase !== 'fire' || !held || !canSpray || !status(x, z, 0).ready) return
    if (c.refilling) {
      c.water = Math.min(capacity, c.water + dt * 120)
      if (c.water >= capacity - 1e-7) {
        c.water = capacity
        c.refilling = false
      }
      return
    }
    const used = Math.min(flow * dt, c.water, c.left)
    c.spraying = true
    c.water -= used
    c.left -= used
    if (c.left < 1e-7) {
      c.left = 0
      c.phase = 'rescue'
      c.spraying = false
    } else if (c.water < 1e-7) {
      c.water = 0
      c.refilling = true
      c.spraying = false
    }
  }
  function rescue(x, z) {
    const c = current
    if (c?.phase !== 'rescue' || !status(x, z, 0).ready) return
    if (++c.saved < c.job.residents) return
    const seconds = Math.ceil(c.time)
    const slip = {
      kind: 'fire',
      plan: 1,
      job: c.job.id,
      response: c.response,
      seconds,
      saved: c.saved,
      ...firePay(c.job, c.response, seconds),
    }
    current = null
    account.credit(slip)
    return slip
  }
  return {
    jobs,
    start,
    advance,
    status,
    deploy,
    rescue,
    cancel() {
      current = null
    },
    get current() {
      return current
    },
  }
}
