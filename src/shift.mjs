// All amounts and times belong to the simulated service.
export const shiftRates = Object.freeze({
  base: 25000,
  ticket: 2500,
  punctual: 10000,
  skipped: 5000,
  impact: 7500,
})
export const clockText = (seconds) => {
  const s = Math.max(0, Math.floor(seconds))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}

// Two through passengers are already seated. One more boards at each
// served departure, matching the animated front-door exchange.
export function shiftPay({ passengers, skipped, impacts, hardBrakes, seconds, allowance, deadline }) {
  const rates = shiftRates
  const stars = Math.max(1, 5 - skipped.length - 2 * impacts - hardBrakes)
  const punctual = skipped.length === 0 && seconds - allowance <= deadline ? rates.punctual : 0
  const comfort = stars === 5 ? 5000 : stars === 4 ? 2500 : 0
  const tickets = passengers * rates.ticket
  const deduction = Math.min(
    rates.base + tickets + comfort + punctual,
    skipped.length * rates.skipped + impacts * rates.impact,
  )
  const total = rates.base + tickets + punctual + comfort - deduction
  return { base: rates.base, tickets, punctual, comfort, deduction, stars, total }
}

export function validShift(item) {
  const fields = ['seconds', 'allowance', 'deadline', 'impacts', 'hardBrakes', 'passengers']
  if (
    item.plan !== 1 ||
    !fields.every((k) => Number.isSafeInteger(item[k]) && item[k] >= 0) ||
    item.allowance > item.seconds ||
    !Array.isArray(item.skipped) ||
    !item.skipped.every((n, i) => [1, 2, 3].includes(n) && (!i || n > item.skipped[i - 1])) ||
    item.passengers !== 6 - item.skipped.length
  )
    return false
  return Object.entries(shiftPay(item)).every(([key, value]) => item[key] === value)
}

export function newShift(deadline) {
  let time = 0,
    held = 0,
    brakeTime = 0,
    lastHit = -Infinity
  const stops = []
  const skipped = []
  const shift = {
    deadline,
    stops,
    skipped,
    passengers: 2,
    impacts: 0,
    hardBrakes: 0,
    get seconds() {
      return Math.floor(time)
    },
    get allowance() {
      return Math.floor(held)
    },
    get remaining() {
      return deadline - this.seconds + this.allowance
    },
    record(index) {
      stops.push({ index, arrival: this.seconds, served: false })
    },
    update(dt, input, speed, room, atStop, exchangeDone) {
      time += dt
      if (atStop) {
        brakeTime = 0
        const stop = stops.at(-1)
        if (exchangeDone && !stop.served) {
          stop.served = true
          if (stop.index !== 4) this.passengers++
        }
        return
      }
      // Delay imposed by the lane or signals, not voluntary waiting.
      if (room < 5 && speed < 4 && input > 0) held += dt
      // Count contact with the traffic envelope, never an ordinary stop.
      if (room <= 0 && speed >= 2 && time - lastHit >= 2) {
        lastHit = time
        this.impacts++
      }
      if (input >= 0 || speed < 1) brakeTime = 0
      else if (speed >= 4 || brakeTime > 0) {
        const threshold = 0.65
        if (brakeTime < threshold && (input === -2 || brakeTime + dt >= threshold)) {
          this.hardBrakes++
          brakeTime = threshold
        }
        brakeTime += dt
      }
    },
    receipt() {
      if (
        stops.at(-1)?.index !== 4 ||
        !stops.at(-1).served ||
        stops.length + skipped.length !== 5 ||
        stops.some((s) => !s.served)
      )
        return null
      const { seconds, allowance, impacts, hardBrakes, passengers } = this
      return {
        kind: 'bst',
        plan: 1,
        seconds,
        allowance,
        deadline,
        impacts,
        hardBrakes,
        passengers,
        skipped: [...skipped],
        ...shiftPay(this),
      }
    },
  }
  return shift
}
