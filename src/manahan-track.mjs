import { stadiumPoint, stadiumAxis } from './map.mjs'

export const halfStraight = 42.195
export const laneWidth = 1.22
export const innerRadius = 36.5
export const laneRadius = lane => innerRadius + (lane - .5) * laneWidth
export const lapLength = lane => 4 * halfStraight + 2 * Math.PI * laneRadius(lane)

// Arc length parameterization keeps speed and heading continuous at both bends.
// The other half is the same path rotated 180 degrees about the centre spot.
export function runnerAt(lane, distance) {
  const half = lapLength(lane) / 2
  const sign = Math.floor(distance / half) % 2 ? -1 : 1
  const d = distance % half
  const r = laneRadius(lane)
  const arc = Math.max(0, d - 2 * halfStraight) / r
  const x = sign * r * Math.cos(arc)
  const z = sign * (halfStraight - Math.min(d, 2 * halfStraight) - r * Math.sin(arc))
  const [a, b] = stadiumAxis
  return [...stadiumPoint(x, z), sign * (b * Math.cos(arc) - a * Math.sin(arc)),
    -sign * (a * Math.cos(arc) + b * Math.sin(arc))]
}
