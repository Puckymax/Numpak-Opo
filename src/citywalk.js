import { atPlatform } from './transit-sim.mjs'
// Original kawung-inspired cloth, drawn once for all lamp posts.
export function cityWalk({ lamp, mat, texture, place, close, stops, row }) {
  mat(
    'kawung',
    texture(256, 768, (c) => {
      const gradient = c.createLinearGradient(0, 0, 256, 0)
      for (const [f, color] of [
        [0, '#771727'],
        [0.33, '#c13a25'],
        [0.68, '#9d1e22'],
        [1, '#641421'],
      ])
        gradient.addColorStop(f, color)
      c.fillStyle = gradient
      c.fillRect(0, 0, 256, 768)
      c.strokeStyle = '#ffce72'
      c.lineWidth = 4
      c.strokeRect(9, 8, 238, 752)
      for (const y of [69, 178, 587, 696]) {
        for (const x of [74, 182]) {
          for (const sign of [-1, 1]) {
            c.beginPath()
            c.ellipse(x, y, 63, 20, (sign * Math.PI) / 4, 0, 2 * Math.PI)
            c.stroke()
            for (const end of [-1, 1]) {
              c.beginPath()
              c.arc(x + end * 26, y + sign * end * 26, 7, 0, 2 * Math.PI)
              c.fillStyle = '#ffd894'
              c.fill()
            }
          }
        }
      }
      c.fillStyle = '#fff2ca'
      c.textAlign = 'center'
      c.font = 'bold 81px Georgia,serif'
      for (const [i, letter] of [...'SOLO'].entries()) c.fillText(letter, 128, 301 + 81 * i)
    }),
  )
  // Keep the pedestrian lane and entrances clear. Geometry goes into the existing 130 m chunks.
  for (let X = -1045; X < 940; X += 48) {
    if (
      close(X, 15) ||
      stops.some(([x]) => Math.abs(X - x) < 5) ||
      [-729, -595, -394].some((x) => Math.abs(X - x) < 10)
    )
      continue
    for (const side of [-1, 1]) {
      if (side > 0 && atPlatform(X)) continue
      const offset = side < 0 ? -8.35 : X < -820 ? 12.7 : 10.4
      row(X, offset, 0, 0.19, 6)
      const { at, tube, panel, cap } = place(X, offset)
      const iron = 0x183531,
        brass = 0xd09a42
      tube([0, 0, 0], [0, 5.97, 0], 0.098, iron)
      tube([0, 0, 0], [0, 0.96, 0], 0.212, iron)
      for (const y of [0.14, 0.92, 1.05, 2.33, 5.31, 5.88])
        tube([0, y, 0], [0, y + 0.08, 0], y < 1 ? 0.23 : 0.133, brass)
      for (const y of [2.52, 5.24]) tube([0, y, 0], [0, y, -side * 1.24], 0.043, brass)
      // Opposite faces have independent UV orientations.
      panel('kawung', -0.012, 2.52, -side * 0.67, 0.93, 2.72)
      panel('kawung', 0.012, 2.52, -side * 0.67, -0.93, 2.72)
      tube([0, 4.53, 0], [0, 5.48, side * 0.91], 0.046, iron)
      tube([0, 5.66, 0], [0, 5.48, side * 1.32], 0.073, iron)
      const s = side * 1.14
      tube([0, 5.55, s], [0, 5.1, s], 0.052, brass)
      for (const [y, w] of [
        [5.17, 0.29],
        [5.1, 0.49],
        [5.03, 0.61],
        [4.47, 0.39],
      ])
        cap(0, y, s, w, w, iron)
      lamp(at(0, 4.75, s), 'lantern')
      tube([0, 4.48, s], [0, 5.03, s], 0.29, 0xffe1a4)
      for (const k of [-1, 1]) {
        tube([k * 0.22, 5.04, s], [k * 0.17, 4.45, s], 0.028, iron)
        tube([0, 5.04, s + k * 0.22], [0, 4.45, s + k * 0.17], 0.028, iron)
      }
    }
  }
}
