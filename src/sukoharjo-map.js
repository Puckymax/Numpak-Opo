import batara from './batara-data.json'
import { wonogiriView, projectWonogiri, wonogiriStops } from './wonogiri-layout.mjs'
import { southView, southPin, southStops } from './sukoharjo-layout.mjs'

export function drawSouth(c, data, footprint, playerX, playerZ, angle, wonogiri) {
  const { width, height, x, z, rotation = Math.PI / 2 } = wonogiri ? wonogiriView : southView
  const area = wonogiri ? data.wonogiri : data.sukoharjo
  c.save()
  c.scale(c.canvas.width / width, c.canvas.height / height)
  c.fillStyle = '#15242e'
  c.fillRect(0, 0, width, height)
  c.save()
  c.translate(width / 2, height / 2)
  c.rotate(-rotation)
  c.translate(-x, -z)
  c.fillStyle = '#273c46'
  for (const [a, b, u, v] of footprint) c.fillRect(a, b, u - a, v - b)
  c.lineJoin = c.lineCap = 'round'
  function lines(paths, color, size) {
    c.strokeStyle = color
    c.lineWidth = size
    c.beginPath()
    for (const path of paths) {
      c.moveTo(...path[0])
      for (let i = 1; i < path.length; i++) c.lineTo(...path[i])
    }
    c.stroke()
  }
  lines(area.rivers, '#4889a5', 21)
  const streets = [...(wonogiri ? data.sukoharjo : data.keraton).roads, ...area.roads,...batara.roads]
  lines(
    streets.map((r) => r[2]),
    '#50616c',
    5,
  )
  lines(
    streets.filter((r) => r[1] >= 8).map((r) => r[2]),
    '#acc0c6',
    13,
  )
  lines([batara.route], '#ff816b', 21)
  for(const {outline} of batara.stations){
    c.fillStyle='#fff4cb'
    c.beginPath()
    c.arc(...outline[0],wonogiri?79:53,0,Math.PI*2)
    c.fill()
  }
  lines([area.spine], '#ffbf32', 33)
  c.restore()
  const text = (t, u, v, size, ink = '#f3f5f0') => {
    c.font = 'bold ' + size + 'px Arial'
    c.strokeStyle = '#15242e'
    c.lineWidth = 31
    c.strokeText(t, u, v)
    c.fillStyle = ink
    c.fillText(t, u, v)
  }
  if (wonogiri) {
    text('SUKOHARJO    →    WONOGIRI', 600, 830, 394, '#ffca42')
    text('19,30 km   •   Jl. Veteran ke Jl. Pemuda', 610, 1390, 278)
    text('↖  UTARA', 16940, 8050, 287, '#a4c4ce')
    c.fillStyle = '#a4c4ce'
    c.fillRect(16940, 7270, 2000, 36)
    text('2 km', 19100, 7360, 245)
    text('Sukoharjo', 600, 5370, 288)
    text('Nguter', 7870, 5600, 288)
    text('Wonogiri', 15940, 4180, 288)
  } else {
    text('SOLO    →    SUKOHARJO', 375, 530, 264, '#ffca42')
    text('11,52 km   •   Gading ke alun-alun', 385, 884, 169)
    text('←  UTARA', 10560, 4970, 178, '#a4c4ce')
    c.fillStyle = '#a4c4ce'
    c.fillRect(10560, 4500, 1000, 24)
    text('1 km', 11700, 4560, 148)
    for (const [name, u, v] of [
      ['Gading', 322, 2990],
      ['Grogol', 2530, 3380],
      ['Telukan', 4580, 4420],
      ['Bulakrejo', 8280, 3200],
      ['Sukoharjo', 9890, 2040],
    ])
      text(name, u, v, 173, '#baceda')
  }
  const factor = wonogiri ? 1.56 : 1
  for (const site of wonogiri ? wonogiriStops : southStops) {
    const [u, v] = site.label
    const [a, b] = wonogiri ? projectWonogiri(...site.at(0, 0)) : southPin(site)
    c.strokeStyle = c.fillStyle = '#ffdc82'
    c.lineWidth = 15
    c.beginPath()
    c.moveTo(a, b)
    c.lineTo(u + 980 * factor, v + (v > b ? -225 : 70) * factor)
    c.stroke()
    c.beginPath()
    c.arc(a, b, 80 * factor, 0, 2 * Math.PI)
    c.fill()
    text(site.name, u, v, 201 * factor, '#ffdc82')
  }
  const dx = playerX - x,
    dz = playerZ - z
  const u = dx * Math.cos(rotation) + dz * Math.sin(rotation)
  const v = dz * Math.cos(rotation) - dx * Math.sin(rotation)
  if (Math.abs(u) < width / 2 && Math.abs(v) < height / 2) {
    c.translate(width / 2 + u, height / 2 + v)
    c.rotate(-angle - rotation)
    if (wonogiri) c.scale(1.55, 1.55)
    c.beginPath()
    c.moveTo(0, -125)
    c.lineTo(90, 92)
    c.lineTo(0, 57)
    c.lineTo(-90, 92)
    c.closePath()
    c.lineWidth = 28
    c.strokeStyle = '#0e273b'
    c.stroke()
    c.fillStyle = '#4af6e7'
    c.fill()
  }
  c.restore()
}
