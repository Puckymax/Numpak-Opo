import { NoColorSpace } from 'three'

// Keep the wear aligned to the four lanes and the tactile path parallel to the curb.
// Separate seed so changing the asphalt doesn't move buildings or trees.
export function pavement(mat, texture, asphalt) {
  let seed = 811
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // Store linear roughness in two small repeating textures. Draw in the same
  // coordinates as the colour maps without consuming any extra random numbers.
  function surface(width, height) {
    const map = texture(
      512,
      256,
      (c) => {
        c.scale(512 / width, 256 / height)
        c.fillStyle = '#eeeeee'
        c.fillRect(0, 0, width, height)
      },
      true,
    )
    map.colorSpace = NoColorSpace
    map.anisotropy = 4
    return { map, ctx: map.image.getContext('2d') }
  }
  const { map: roadWear, ctx: wear } = surface(2048, 1024)
  const road = texture(
    2048,
    1024,
    (c) => {
      for (let x = 0; x < 2048; x += 512)
        for (let y = 0; y < 1024; y += 512) c.drawImage(asphalt.image, x, y, 512, 512)
      for (let i = 0; i < 4; i++) {
        const y = i * 256
        const tracks = wear.createLinearGradient(0, y, 0, y + 256)
        for (const p of [0, 0.27, 0.5, 0.73, 1])
          tracks.addColorStop(p, p === 0.27 || p === 0.73 ? '#777777' : '#eeeeee')
        wear.fillStyle = tracks
        wear.fillRect(0, y, 2048, 256)
        const g = c.createLinearGradient(0, y, 0, y + 256)
        for (const [p, color] of [
          [0, '#b3ac9d29'],
          [0.16, '#7766580a'],
          [0.27, '#19192347'],
          [0.42, '#211e1e0b'],
          [0.5, '#918a7d21'],
          [0.58, '#16191e09'],
          [0.73, '#17192245'],
          [0.86, '#7365560a'],
          [1, '#b3ac9d29'],
        ])
          g.addColorStop(p, color)
        c.fillStyle = g
        c.fillRect(0, y, 2048, 256)
        for (let j = 0; j < 480; j++) {
          c.fillStyle = random() > 0.6 ? '#faeed413' : '#100f141c'
          c.fillRect(random() * 2048, y + random() * 256, 8 + random() * 133, 0.4 + random() * 1.8)
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = 80 + random() * 1670,
          y = 52 + random() * 798
        c.fillStyle = i % 2 ? '#25283365' : '#42434747'
        c.strokeStyle = '#211e1c78'
        c.lineWidth = 1.4
        const patch = new Path2D()
        const w = 45 + random() * 147,
          h = 26 + random() * 88
        for (const [a, b] of [
          [0, 0],
          [w, 3],
          [w + 2, h],
          [4, h],
          [0, 0],
        ])
          patch.lineTo(x + a + random() * 4, y + b + random() * 4)
        c.fill(patch)
        c.stroke(patch)
        wear.fillStyle = i % 2 ? '#919191' : '#dddddd'
        wear.fill(patch)
      }
      for (let i = 0; i < 18; i++) {
        let x = random() * 1950,
          y = random() * 1024
        c.beginPath()
        c.moveTo(x, y)
        for (let j = 0; j < 23; j++) {
          x += random() * 12 - 2
          y += random() * 14 - 7
          c.lineTo(x, y)
        }
        c.strokeStyle = '#19191a95'
        c.lineWidth = 0.8 + random() * 1.3
        c.stroke()
      }
      for (const side of [0, 1]) {
        c.save()
        if (side) {
          c.translate(0, 1024)
          c.scale(1, -1)
        }
        const g = c.createLinearGradient(0, 0, 0, 49)
        g.addColorStop(0, '#201912ab')
        g.addColorStop(1, '#53463500')
        c.fillStyle = g
        c.fillRect(0, 0, 2048, 49)
        c.fillStyle = '#28231e88'
        c.fillRect(0, 16, 2048, 1.5)
        for (let i = 0; i < 770; i++) {
          c.fillStyle = ['#372d22', '#987445', '#b19c5e', '#43372b'][i % 4]
          c.fillRect(random() * 2048, random() ** 2 * 32, 1 + random() * 4, random() * 3)
        }
        c.restore()
      }
    },
    true,
  )
  road.anisotropy = 8
  mat('avenueRoad', road, { roughnessMap: roadWear })
  const { map: tileWear, ctx: tile } = surface(1536, 768)
  const walk = texture(
    1536,
    768,
    (c) => {
      c.fillStyle = '#554f46'
      c.fillRect(0, 0, 1536, 768)
      for (let j = 0; j < 24; j++) {
        const y = j * 32
        const border = j === 0 || j === 5 || j === 6 || j === 19 || j === 23
        for (let i = -1; i < 24; i++) {
          const x = i * 64 + (j % 2) * 32
          const v = (border ? 84 : j < 6 ? 136 : 161) + random() * 26
          c.fillStyle = 'rgb(' + v + ',' + (v - 7) + ',' + (v - 15) + ')'
          c.fillRect(x, y, 63, 31)
          const grit = 149 + (v % 26) * 2
          tile.fillStyle = 'rgb(0,' + grit + ',0)'
          tile.fillRect(x + 1, y + 1, 61, 29)
          c.fillStyle = '#ffffff47'
          c.fillRect(x, y, 62, 1)
          c.fillStyle = '#1f1a157a'
          c.fillRect(x, y + 30, 62, 1)
        }
      }
      // Six raised ribs per guiding tile. Darker edge bands separate the furnishing zone.
      for (let x = 0; x < 1536; x += 48) {
        c.fillStyle = '#86652a'
        c.fillRect(x, 384, 48, 48)
        c.fillStyle = '#dfa938'
        c.fillRect(x, 385, 47, 46)
        for (let j = 0; j < 6; j++) {
          const y = 388 + j * 7
          c.fillStyle = '#986624'
          c.fillRect(x + 3, y, 42, 5)
          c.fillStyle = '#faca59'
          c.fillRect(x + 3, y, 42, 3)
          tile.fillStyle = '#737373'
          tile.fillRect(x + 3, y, 42, 3)
          c.fillStyle = '#ffe399'
          c.fillRect(x + 3, y, 42, 1)
        }
      }
      for (let i = 0; i < 49000; i++) {
        c.fillStyle = i % 2 ? '#ffffff19' : '#281d1423'
        c.fillRect(random() * 1536, random() * 768, 1 + random() * 2, 1 + random() * 2)
      }
    },
    true,
  )
  walk.anisotropy = 8
  mat('walk', walk, { roughnessMap: tileWear })
  mat(
    'drain',
    texture(256, 128, (c) => {
      c.fillStyle = '#292928'
      c.fillRect(0, 0, 256, 128)
      c.fillStyle = '#726d63'
      c.fillRect(5, 5, 246, 118)
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 12; i++) {
          c.fillStyle = '#9c968b'
          c.fillRect(11 + 20 * i, 13 + j * 56, 11, 48)
          c.fillStyle = '#181918'
          c.fillRect(11 + 20 * i, 11 + j * 56, 11, 48)
        }
    }),
  )
}
