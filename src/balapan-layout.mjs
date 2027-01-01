import { balapanLocal } from './map.mjs'

// Follow the mapped ends. Some OSM polygons overlap rails, so the rendered
// centres and widths are set in the station frame, clear of the train.
const sections = {
  1: [-25.1, 2.6],
  '1;2': [-29.86, 0.95],
  '2;3': [-36, 4.65],
  '3;4': [-42.92, 1.55],
  4: [-49.85, 5.5],
  5: [-71.85, 3.2],
  '5;6': [-77.8, 2.05],
  '6;7': [-82.9, 1.55],
  '7;8': [-90.3, 6.6],
}

export function platformSpans(north) {
  return north.platforms.map(([ref, outline]) => {
    const xs = outline.map(([u, v]) => balapanLocal(u, v)[0])
    const [z, depth] = sections[ref]
    return { ref, start: Math.min(...xs), end: Math.max(...xs), z, depth }
  })
}

export const seatRows = [-18, -8, 8, 18]
export const walkingLanes = [
  { ref: '2;3', z: -34.85, speed: 1.13, centres: [-54, -13, 31, 70] },
  { ref: '2;3', z: -37.42, speed: 1.28, centres: [-51, -10, 34, 73] },
  // Platform 4 only reaches x = -61.72. Allow 16 m either side of each
  // walker and keep the return paths separated when they turn around.
  { ref: '4', z: -48.8, speed: 1.17, centres: [-44, -10, 31, 70] },
]
