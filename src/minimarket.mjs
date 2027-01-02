import { sections, bill } from './groceries.mjs'

// Two shoppers share a one-way loop. The second waits a basket length behind
// the first, then moves up to the till while the first returns past the window.
const routeA = [
  [0, 3.1, 2.47, 1.57],
  [5, 3.1, 2.47, 1.57],
  [6.6, 4.6, 2.47, 0],
  [11, 4.6, 6.95, -1.57],
  [14, 4.6, 6.95, 0],
  [16, 3.1, 7.4, -1.57],
  [20, 3.1, 7.4, -1.57],
  [22, 3.1, 5.65, 3.14],
  [26.5, 3.1, 5.65, 3.14],
  [30, 3.1, 2.47, 1.57],
  [32, 3.1, 2.47, 1.57],
]
const routeB = [
  [0, 3.1, 3.75, 1.57],
  [6.5, 3.1, 3.75, 1.57],
  [8, 3.1, 2.47, 1.57],
  [13, 3.1, 2.47, 1.57],
  [14.5, 4.6, 2.47, 0],
  [18, 4.6, 5.65, 0],
  [22, 4.6, 5.65, 0],
  [24, 4.6, 7.4, -1.57],
  [25.6, 3.1, 7.4, -1.57],
  [27.3, 3.1, 7.4, -1.57],
  [31, 3.1, 3.75, 1.57],
  [32, 3.1, 3.75, 1.57],
]
const routeC = [
  [0, -3.05, 4, 0],
  [4, -3.05, 4, 0],
  [8, -3.05, 7.4, -1.57],
  [11, -3.05, 7.4, -1.57],
  [13, -4.5, 7.4, 3.14],
  [19, -4.5, 2, 3.14],
  [22, -4.5, 2, 3.14],
  [24, -3.05, 2, 0],
  [26, -3.05, 4, 0],
  [32, -3.05, 4, 0],
]
function position(route, time) {
  const t = time % 32
  const i = route.findIndex((point) => point[0] > t)
  const [start, x, y, from] = route[i - 1],
    [end, u, d, to] = route[i]
  const f = (t - start) / (end - start)
  const walk = x !== u || y !== d
  const angle = walk ? Math.atan2(y - d, u - x) : to
  const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
  return {
    u: x + (u - x) * f,
    d: y + (d - y) * f,
    walk,
    phase: t * 5.3,
    turn: turn(turn(from, angle, Math.min(1, (t - start) * 3)), to, Math.max(0, 1 - (end - t) * 3)),
  }
}
const routes = [routeA, routeB, routeC]
export function minimarket(mainAt) {
  const [x, z, a, b] = mainAt(44, -20)
  const at = (u, d) => [x + a * u + b * d, z + b * u - a * d]
  const local = (X, Z) => [(X - x) * a + (Z - z) * b, (X - x) * b - (Z - z) * a]
  const near = (X, Z, r = 14) => Math.abs(X - x) < r && Math.abs(Z - z) < r
  function inside(X, Z) {
    if (!near(X, Z)) return false
    const [u, d] = local(X, Z)
    return Math.abs(u) < 5.55 && d > 0 && d < 9.35
  }
  const visitors = routes.map((route) => position(route, 0))
  let time = 0,
    leftTime = 0,
    opening = 0,
    hold = 0
  const cart = {}
  function advance(dt, X, Z) {
    if (!near(X, Z, 46)) {
      opening = hold = 0
      return
    }
    const [u, d] = local(X, Z)
    if (Math.abs(u) < 1.95 && Math.abs(d) < 2.25) hold = 0.7
    else hold = Math.max(0, hold - dt)
    opening = Math.min(1, Math.max(0, opening + dt * (hold ? 2.1 : -1.55)))
    const next = routes.map((r, i) => position(r, (i === 2 ? leftTime : time) + dt))
    const dist = (p) => (p.u - u) ** 2 + (p.d - d) ** 2
    // Keep queue spacing if the player steps into a shopper's path.
    const stopped = (i) => dist(next[i]) < 0.72 ** 2 && dist(next[i]) < dist(visitors[i])
    if (stopped(0) || stopped(1)) {
      visitors[0].walk = visitors[1].walk = false
    } else {
      time += dt
      visitors[0] = next[0]
      visitors[1] = next[1]
    }
    if (stopped(2)) visitors[2].walk = false
    else {
      leftTime += dt
      visitors[2] = next[2]
    }
  }
  function door(X, Z, r) {
    if (!near(X, Z, 3)) return false
    const [u, d] = local(X, Z)
    return Math.abs(d) < r + 0.065 && Math.abs(u) < 1.36 && Math.abs(u) + r > opening * 1.33
  }
  function occupied(X, Z, r) {
    if (!near(X, Z)) return false
    const [u, d] = local(X, Z)
    return door(X, Z, r) || visitors.some((p) => (p.u - u) ** 2 + (p.d - d) ** 2 < (r + 0.26) ** 2)
  }
  function action(X, Z) {
    if (!near(X, Z)) return
    const [u, d] = local(X, Z)
    if (Math.abs(u) < 2 && d >= -6 && d <= 0) return { hint: true, label: 'Laras Mart • Pintu otomatis' }
    if (!inside(X, Z)) return
    const { count } = bill(cart)
    if (d < 3.03 && d > 0.75 && u > 0.55 && u < 4.95 && (u < 1.8 || d > 1.95))
      return { type: 'checkout', label: count ? 'Bayar • ' + count + ' barang' : 'Lihat keranjang' }
    const section =
      d > 6.85 && Math.abs(u) < 4.95
        ? 0
        : d > 3 && d <= 6.85 && Math.abs(u) < 4.99
          ? u <= 0.001
            ? 1
            : 2
          : -1
    if (section >= 0)
      return { type: 'shelf', section, label: sections[section] + (count ? ' • ' + count : '') }
    return {
      hint: true,
      label: count ? 'Kasir di dekat pintu • ' + count + ' barang' : 'Dekati rak atau kulkas',
    }
  }
  return {
    at,
    local,
    near,
    inside,
    action,
    advance,
    occupied,
    door,
    visitors,
    cart,
    x,
    z,
    a,
    b,
    axis: [a, b],
    yaw: Math.atan2(-b, a),
    get opening() {
      return opening
    },
  }
}
