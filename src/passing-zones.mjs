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
