// Simulated contracts. Keep plan 1 independent of later timetable/rate changes.
export const railContracts = {
  city: {
    route: 'city',
    title: 'Purwosari → Solo Kota',
    legs: 6,
    base: 40000,
    punctual: 10000,
    comfort: 10000,
    deadline: 600,
  },
  out: {
    route: 'out',
    title: 'Purwosari → Wonogiri',
    legs: 4,
    base: 180000,
    punctual: 30000,
    comfort: 20000,
    deadline: 3000,
  },
  back: {
    route: 'back',
    title: 'Wonogiri → Purwosari',
    legs: 4,
    base: 180000,
    punctual: 30000,
    comfort: 20000,
    deadline: 3000,
  },
}
for (const route of ['out', 'back']) {
  const one = railContracts[route]
  railContracts[route + 'PP'] = {
    route,
    round: true,
    title: one.title.replace('→', '↔'),
    legs: 8,
    base: 2 * one.base,
    punctual: 2 * one.punctual,
    comfort: 2 * one.comfort,
    deadline: 2 * one.deadline,
  }
}

export function railPay(code, seconds = 0, emergency = 0) {
  const contract = railContracts[code]
  const { base, deadline, legs } = contract
  const service = legs * 5000
  const stars = Math.max(1, 5 - emergency)
  const comfort = stars === 5 ? contract.comfort : stars === 4 ? contract.comfort / 2 : 0
  const punctual = seconds <= deadline ? contract.punctual : 0
  return { base, service, stars, comfort, punctual, total: base + service + comfort + punctual }
}

export const maxRailIncome = Math.max(...Object.keys(railContracts).map((code) => railPay(code).total))

export function validRailReceipt(item) {
  if (
    item.plan !== 1 ||
    typeof item.code !== 'string' ||
    !Object.hasOwn(railContracts, item.code) ||
    ![item.seconds, item.emergency].every((n) => Number.isSafeInteger(n) && n >= 0)
  )
    return false
  return Object.entries(railPay(item.code, item.seconds, item.emergency)).every(([k, v]) => item[k] === v)
}

export function railDuty(code) {
  const contract = railContracts[code]
  let elapsed = 0,
    braking = false,
    emergency = 0,
    arrivals = 0
  return {
    code,
    contract,
    get seconds() {
      return Math.floor(elapsed + 1e-8)
    },
    get emergency() {
      return emergency
    },
    get arrivals() {
      return arrivals
    },
    arrive() {
      arrivals++
    },
    update(dt, speed, control) {
      elapsed += dt
      if (!braking && control === -2 && speed >= 4) emergency++
      braking = control === -2
    },
    receipt() {
      if (arrivals !== contract.legs) return null
      return {
        kind: 'rail',
        plan: 1,
        code,
        seconds: this.seconds,
        emergency,
        ...railPay(code, this.seconds, emergency),
      }
    },
  }
}
