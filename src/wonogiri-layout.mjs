// The clipping strips in wonogiri.py, in metres east and south of Solo.
export const wonogiriStrips = [
  [1900, 12900, 4100, 14300],
  [3150, 14300, 5350, 16100],
  [4100, 16100, 6500, 18100],
  [5100, 18100, 7540, 19800],
  [6360, 19800, 8390, 22400],
  [6800, 22400, 9490, 24000],
  [7750, 24000, 10400, 25300],
  [9180, 25300, 12600, 26330],
  [10000, 26330, 13000, 28000],
]

// Rotate the SE highway into the wide map. Canvas and pointer use inverse rotations.
const rotation = Math.atan2(14565, 9416)
export const wonogiriView = { x: 7000, z: 20100, width: 21000, height: (21000 * 5440) / 12960, rotation }
const { x, z, width, height } = wonogiriView
const a = Math.cos(rotation),
  b = Math.sin(rotation)
export function wonogiriPoint(u, v) {
  const i = (u - 0.5) * width,
    j = (v - 0.5) * height
  return [x + a * i - b * j, z + b * i + a * j]
}
export function projectWonogiri(u, v) {
  return [width / 2 + a * (u - x) + b * (v - z), height / 2 - b * (u - x) + a * (v - z)]
}
