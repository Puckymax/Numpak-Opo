// A 3 m tile, encoded as signed horizontal components of the surface normal.
// Sample two adjacent layers at runtime to keep the animation independent of FPS.
export const tileSize = 128
export const frameCount = 24
export const period = 1.6
export function rippleFrames() {
  let seed = 775
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const area = tileSize * tileSize
  const slope = new Float32Array(2 * area * frameCount)
  for (let i = 0; i < 52; i++) {
    const x = random() * tileSize,
      y = random() * tileSize
    const phase = random(),
      lifetime = 0.28 + random() * 0.16
    const reach = 8 + random() * 6
    for (let frame = 0; frame < frameCount; frame++) {
      const age = ((frame / frameCount + phase) % 1) / lifetime
      if (age >= 1) continue
      const radius = age * reach
      const amplitude = Math.min(1, age * 12) * (1 - age) ** 1.35
      const limit = Math.ceil(radius) + 4
      for (let v = Math.floor(y) - limit; v <= y + limit; v++)
        for (let u = Math.floor(x) - limit; u <= x + limit; u++) {
          const dx = u - x,
            dy = v - y,
            d = Math.hypot(dx, dy)
          const wave = d - radius
          if (wave > 3 || wave < -5 || d === 0) continue
          // Opposite slopes of the crest and a smaller trailing ring.
          const s = (amplitude * Math.sin(2.42 * wave) * Math.exp(-0.32 * wave * wave)) / d
          const index =
            2 * (frame * area + ((v + tileSize) % tileSize) * tileSize + ((u + tileSize) % tileSize))
          slope[index] += dx * s
          slope[index + 1] += dy * s
        }
    }
  }
  const bytes = new Uint8Array(slope.length)
  for (let i = 0; i < slope.length; i += 2) {
    const scale = 127 / Math.hypot(1, slope[i], slope[i + 1])
    bytes[i] = Math.round(128 + slope[i] * scale)
    bytes[i + 1] = Math.round(128 + slope[i + 1] * scale)
  }
  return bytes
}
