import { inner } from './corridor.mjs'

// East coordinates on the Slamet Riyadi centreline in assets/solo.json.
// Danar Hadi lies between crossings -548 and -304. The second stretch
// ends before the access to Gambir Anom, well before the crossing at -24.
export const danarHadi = { start: -505, finish: -337, arrival: -394 }
export const jawaGambir = { start: -224, finish: -129, arrival: -183 }
const zones = [danarHadi, jawaGambir]

// The margin is used only to sense nearby obstacles. Both lane changes must fit inside the unpadded limits.
export function passingZone(X, margin = 0) {
  for (const zone of zones) {
    if (X >= zone.start - margin && X <= zone.finish + margin) return zone
  }
  return null
}

// Reserve the approach and destination lanes while a vehicle is signalling
// or steering. Use the centreline X, not the offset model's world coordinate.
export function innerOccupied(traffic, X, space, lateral = 2.7) {
  return traffic.some(
    (c) =>
      !c.returnIn &&
      !c.branch &&
      !c.depart &&
      (Math.abs(c.offset - inner) <= lateral || c.change?.to === inner) &&
      Math.abs(c.X - X) < c.half + space,
  )
}

// Pick a free slot on the inner lane, including traffic turning into it.
// Only evaluated when visiting the shortcut, never move an NPC to make room.
export function arrivalSlot(zone, traffic, half) {
  for (const delta of [0, -8, 8, -16, 16, -24, 24]) {
    const X = zone.arrival + delta
    if (X - half < zone.start || X + half > zone.finish) continue
    if (!innerOccupied(traffic, X, half + 2)) return X
  }
  return null
}
