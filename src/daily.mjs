// The city uses WIB (UTC+7), including when the user's browser is in another zone.
export const dayMs = 86400000
export const soloDay = (now = Date.now()) => Math.floor((now + 7 * 3600000) / dayMs)
export const professions = {
  becak: 'Becak',
  bst: 'Sopir BST',
  rail: 'Masinis',
  ojek: 'Ojek online',
  courier: 'Kurir',
  fire: 'Damkar',
  operator: 'Alat berat',
  freight: 'Truk',
}
export const goals = { kinds: 3, income: 100000, perKind: 2500, completion: 20000, extra: 5000, cap: 30000 }
export const streakPay = (streak) => Math.min(goals.cap, Math.max(0, streak - 1) * goals.extra)
export const complete = (d) => d.kinds.length >= goals.kinds && d.income >= goals.income
export const reward = (d) =>
  d.kinds.length * goals.perKind + (complete(d) ? goals.completion + streakPay(d.streak) : 0)
export const available = (d) => d.past + reward(d) - d.paid

// past includes all bonuses earned before this date. paid is cumulative.
// Only a paid job can extend the streak. Looking at the board never awards money.
export function today(previous, day) {
  if (previous && day <= previous.day) return previous
  const consecutive = previous && day === previous.day + 1 && complete(previous)
  return {
    day,
    kinds: [],
    income: 0,
    streak: consecutive ? previous.streak : 0,
    past: previous ? previous.past + reward(previous) : 0,
    paid: previous?.paid ?? 0,
  }
}

export function recordDaily(previous, day, kind, income) {
  const before = today(previous, day)
  if (day < before.day || !income) return before
  const kinds = before.kinds.includes(kind) ? before.kinds : [...before.kinds, kind]
  const next = { ...before, kinds, income: before.income + income }
  if (!complete(before) && complete(next)) next.streak++
  return next
}

export function validDaily(d, count, earnings) {
  if (
    !d ||
    !['day', 'income', 'streak', 'past', 'paid'].every((k) => Number.isSafeInteger(d[k]) && d[k] >= 0) ||
    !Array.isArray(d.kinds) ||
    !d.kinds.every((k) => typeof k === 'string' && Object.hasOwn(professions, k)) ||
    new Set(d.kinds).size !== d.kinds.length ||
    d.kinds.length > count ||
    !!d.kinds.length !== !!d.income ||
    d.income > earnings ||
    (complete(d) && !d.streak) ||
    d.streak * goals.kinds > count ||
    d.paid % goals.perKind ||
    d.past % goals.perKind
  )
    return false
  const earlier = count - d.kinds.length
  const maxPast = earlier * goals.perKind + Math.floor(earlier / goals.kinds) * (goals.completion + goals.cap)
  return d.past <= maxPast && available(d) >= 0
}
