// Bands follow the same solar elevation as the sky. The visual clock can
// jump in either direction, so never depend on a previous frame or Date.now.
function ramp(min, max, x) {
  const t = Math.max(0, Math.min(1, (x - min) / (max - min)))
  return t * t * (3 - 2 * t)
}
export function lightLevels(elevation, minute, storm) {
  const low = elevation - (storm ? 3 : 0)
  const evening = ramp(300, 360, minute) * (1 - ramp(1275, 1395, minute))
  return {
    street: 1 - ramp(-4, 4, low),
    shop: (1 - ramp(-2, 8, low)) * (0.16 + 0.84 * evening),
    home: (1 - ramp(-8, 1, low)) * (0.22 + 0.78 * evening),
  }
}

// World aligned, one texel per metre. Independent channels for overhead
// lighting, lanterns, warm shop lights and cool shop lights. Quantise once
// per emitter so moving the cache does not change overlapping light pools.
export const fieldSize = 256
export function lightField(sources) {
  const size = fieldSize,
    half = size / 2
  const data = new Uint8Array(size * size * 4)
  let cx = Infinity,
    cz = Infinity
  return {
    data,
    get x() {
      return cx
    },
    get z() {
      return cz
    },
    update(x, z) {
      if (Math.abs(x - cx) < 32 && Math.abs(z - cz) < 32) return false
      cx = Math.round(x)
      cz = Math.round(z)
      data.fill(0)
      for (const { x, z, radius, channel, power } of sources) {
        const u = x - cx + half - 0.5,
          v = z - cz + half - 0.5
        if (u < -radius || v < -radius || u >= size + radius || v >= size + radius) continue
        const endX = Math.min(size, u + radius),
          endZ = Math.min(size, v + radius)
        for (let j = Math.max(0, Math.ceil(v - radius)); j < endZ; j++) {
          for (let i = Math.max(0, Math.ceil(u - radius)); i < endX; i++) {
            const d = ((i - u) ** 2 + (j - v) ** 2) / (radius * radius)
            if (d >= 1) continue
            const k = (j * size + i) * 4 + channel
            const energy = (power * (1 - d) ** 2) / (1 + 4 * d)
            data[k] = Math.min(255, data[k] + Math.round(255 * energy))
          }
        }
      }
      return true
    },
  }
}
