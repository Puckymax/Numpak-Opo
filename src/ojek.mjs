import { meter, quote } from './economy.mjs'
import { orders } from './ojek-routes.mjs'

export function ojekService(mainAt, account) {
  const jobs = orders.map((order) => ({
    ...order,
    start: mainAt(order.X, -2.05),
    finish: mainAt(order.Y, -2.05),
    meters: quote(mainAt, order.X, order.Y).meters,
  }))
  let current = null,
    quality = null
  function cancel() {
    current = quality = null
  }
  function status(x, z, speed) {
    if (!current) return null
    const at = quality ? current.finish : current.start
    const distance = Math.hypot(at[0] - x, at[1] - z)
    const near = distance <= 8
    return {
      at,
      X: quality ? current.Y : current.X,
      distance,
      near,
      ready: near && Math.abs(speed) <= 0.15,
      label: quality ? current.end : current.from,
      action: quality ? 'Antar' : 'Jemput',
    }
  }
  return {
    jobs,
    cancel,
    status,
    get current() {
      return current
    },
    get onboard() {
      return !!quality
    },
    start(job) {
      if (current || !jobs.includes(job)) return false
      current = job
      return true
    },
    move(meters) {
      quality?.move(meters)
    },
    impact(speed, time) {
      quality?.impact(speed, time)
    },
    act(x, z, speed) {
      const target = status(x, z, speed)
      if (!target) return
      if (!target.near) return 'Dekati penanda hingga 8 m'
      if (!target.ready) return 'Berhenti dulu untuk melayani penumpang'
      if (!quality) {
        quality = meter(current)
        return current.passenger + ' naik • Antar ke ' + current.end
      }
      const receipt = quality.receipt()
      const slip = { kind: 'ojek', ...receipt, total: receipt.price + receipt.tip }
      cancel()
      account.credit(slip)
      return slip
    },
  }
}
