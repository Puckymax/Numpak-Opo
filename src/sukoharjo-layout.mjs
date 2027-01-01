// Same four OSM clipping rectangles as sukoharjo.py, in metres east and south.
export const southStrips = [
  [-740, 1800, 1130, 4700],
  [-510, 4700, 1480, 7200],
  [560, 7200, 2170, 10100],
  [1480, 10100, 3020, 12900],
]

// South points right in this long, narrow map. Keep the city map at its
// original scale and put both rendering and touch in this coordinate frame.
export const southView = { x: 1130, z: 7150, width: 12960, height: 5440 }
export function southPoint(u, v) {
  return [southView.x - (v - .5) * southView.height, southView.z + (u - .5) * southView.width]
}
