// Periodic value noise shares edges at all scales. No draws from the traffic RNG.
function noise(x, y, size) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const blend = (t) => t * t * (3 - 2 * t)
  const a = blend(x - i),
    b = blend(y - j)
  function value(u, v) {
    const h = Math.imul((u % size) + ((v % size) << 10), 0x45d9f3b)
    return (Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0) / 4294967296
  }
  return (
    (1 - b) * ((1 - a) * value(i, j) + a * value(i + 1, j)) +
    b * ((1 - a) * value(i, j + 1) + a * value(i + 1, j + 1))
  )
}
export function grain(texture, plaster = false, samples) {
  return texture(
    256,
    256,
    (c, w, h) => {
      const pixels = c.createImageData(w, h)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const layer = (s) => noise((x * s) / w, (y * s) / h, s)
          const n =
            0.48 * layer(4) + 0.26 * layer(8) + 0.15 * layer(16) + 0.07 * layer(32) + 0.04 * layer(128)
          const i = (x + y * w) * 4
          const v = plaster ? 221 + 28 * n + 14 * layer(256) - 13 * noise(x / 3, y / 64, 256) : n * 255
          pixels.data.set([v, v, plaster ? v - 4 : v, 255], i)
        }
      if (samples) {
        for (let i = 0; i < w * h; i++) samples[i] = pixels.data[i * 4]
      }
      c.putImageData(pixels, 0, 0)
    },
    true,
  )
}
