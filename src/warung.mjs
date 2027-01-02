// Prices and indices are part of the v5 save format. Prices are simulated.
export const menu = [
  { name: 'Nasi liwet', detail: 'Ayam suwir, labu siam dan areh', price: 12000 },
  { name: 'Timlo Solo', detail: 'Kuah bening, sosis solo dan telur', price: 10000 },
  { name: 'Serabi', detail: 'Dua serabi santan dan gula jawa', price: 5000 },
  { name: 'Es teh', detail: 'Teh melati, gula dan es batu', price: 3000 },
]

// Only store the number sold of each item. Reconstruct expenses at load time.
export function mealCost(meals) {
  if (meals === undefined) return 0
  if (!Array.isArray(meals) || meals.length !== menu.length) return NaN
  let cost = 0
  for (const [i, item] of menu.entries()) {
    const count = meals[i]
    if (!Number.isSafeInteger(count) || count < 0) return NaN
    cost += count * item.price
  }
  return Number.isSafeInteger(cost) ? cost : NaN
}

// Fictional plot north of Slamet Riyadi, west of the Ngarsopuro stop.
// Coordinates u across the entrance, d increasing into the dining room.
export function warungSite(mainAt) {
  const [x, z, a, b] = mainAt(106, -20)
  const at = (u, d) => [x + a * u + b * d, z + b * u - a * d]
  const local = (X, Z) => [(X - x) * a + (Z - z) * b, (X - x) * b - (Z - z) * a]
  const near = (X, Z, r = 12) => Math.abs(X - x) < r && Math.abs(Z - z) < r
  const inside = (X, Z) => {
    if (!near(X, Z)) return false
    const [u, d] = local(X, Z)
    return Math.abs(u) < 4.8 && d > 0 && d < 8.4
  }
  // Advance on the simulation clock even when the camera looks away.
  // Yield to someone standing in the aisle. Never catch up in one jump.
  let delay = 0
  let visitor = customer(0)
  function advance(time, dt, x, z) {
    if (!near(x, z, 46)) return
    const next = customer(time - delay)
    const [u, d] = local(x, z)
    if (
      Math.abs(u - visitorU) < 0.66 &&
      Math.abs(d - next.d) < 0.72 &&
      Math.abs(d - next.d) < Math.abs(d - visitor.d)
    ) {
      delay += dt
      visitor.walk = false
    } else visitor = next
  }
  function occupied(x, z, radius) {
    if (!near(x, z)) return false
    const [u, d] = local(x, z)
    return (u - visitorU) ** 2 + (d - visitor.d) ** 2 < (radius + 0.25) ** 2
  }
  function action(X, Z) {
    if (!near(X, Z)) return
    const [u, d] = local(X, Z)
    if (Math.abs(u) < 1.55 && d >= 4.15 && d <= 5.7) return { type: 'meal', label: 'Pesan makanan' }
    if (Math.abs(u) < 1.55 && d >= -5 && d <= 0) return { hint: true, label: 'Warung Sari • Jalan masuk' }
    if (inside(X, Z))
      return { hint: true, label: 'Dekati kasir • ' + Math.ceil(Math.hypot(u, 5.6 - d)) + ' m' }
  }
  return {
    advance,
    occupied,
    get visitor() {
      return visitor
    },
    at,
    local,
    inside,
    near,
    action,
    x,
    z,
    a,
    b,
    yaw: Math.atan2(-b, a),
  }
}

// One customer walks through the left half of the doorway, waits and
// returns to the pavement. Ease into turns without snapping at the loop.
export const visitorU = -0.92
export function customer(time) {
  const t = time % 24
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
  const facing = smooth(t - 11) - smooth(t - 23)
  const distance = 9 * (smooth(t / 9) - smooth((t - 12) / 9))
  return {
    d: distance - 4,
    turn: Math.PI * facing,
    walk: t < 9 || (t >= 12 && t < 21),
    phase: distance * ((14 * Math.PI) / 9),
  }
}
