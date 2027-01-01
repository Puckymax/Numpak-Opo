// Tileable value noise. An independent seed keeps the rest of Solo unchanged.
function plaster(c, w, h) {
  let seed = 1908
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const grid = Float32Array.from({ length: 65536 }, random)
  function noise(x, y, n) {
    const mask = n - 1,
      u = x * n,
      v = y * n,
      i = Math.floor(u),
      j = Math.floor(v)
    const s = u - i,
      t = v - j
    const r = (j & mask) * 256,
      k = ((j + 1) & mask) * 256,
      l = i & mask,
      m = (i + 1) & mask
    return ((1 - s) * grid[r + l] + s * grid[r + m]) * (1 - t) + ((1 - s) * grid[k + l] + s * grid[k + m]) * t
  }
  const pixels = c.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h,
        grain = random() - 0.5
      const damp =
        noise(x, y, 4) * 0.38 + noise(x, y, 16) * 0.3 + noise(x, y, 64) * 0.2 + noise(x, y, 128) * 0.12
      const crack = noise(x, y, 32) * 0.5 + noise(x, y, 128) * 0.32 + random() * 0.18
      const runoff = noise(x, y / 8, 128) * 0.45 + noise(x, y, 8) * 0.55
      let v = 191 + (damp - 0.5) * 261 + grain * 45 - 90 * Math.max(0, runoff - 0.47)
      if (damp + crack * 0.28 < 0.51) v -= 36
      if (crack > 0.78) v += 42
      const brick = damp + 0.22 * crack < 0.405
      if (brick) v = (j % 10 < 1 || (i + (Math.floor(j / 10) % 2) * 12) % 24 < 1 ? 105 : 158) + grain * 42
      const k = (j * w + i) * 4
      pixels.data[k] = v + 6
      pixels.data[k + 1] = v - (brick ? 43 : 2)
      pixels.data[k + 2] = v - (brick ? 67 : 14)
      pixels.data[k + 3] = 255
    }
  c.putImageData(pixels, 0, 0)
}
function panes(c, w, h) {
  c.fillStyle = '#281f1d'
  c.fillRect(0, 0, w, h)
  const reflection = c.createLinearGradient(0, 0, 0, h)
  for (const [t, color] of [
    [0, '#859699'],
    [0.32, '#54535a'],
    [0.78, '#30292b'],
    [1, '#5e5a50'],
  ])
    reflection.addColorStop(t, color)
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 3; i++) {
      const x = i * 64 + 4,
        y = j * 64 + 5
      c.fillStyle = reflection
      c.fillRect(x, y, 56, 55)
      c.fillStyle = 'rgba(235,214,186,' + (0.09 + 0.085 * Math.sin(j * 234 + i * 454)) + ')'
      c.fillRect(x, y, 56, 55)
      c.fillStyle = '#baa88d'
      c.fillRect(x - 2, y, 2, 56)
      c.fillRect(x, y + 54, 56, 2)
    }
}
function lettering(c, w, h) {
  const text = 'THE HERITAGE PALACE'
  c.translate(w / 2, 0)
  c.font = 'bold 150px Georgia,serif'
  c.textAlign = 'center'
  c.scale((w * 0.97) / c.measureText(text).width, 1.48)
  const g = c.createLinearGradient(0, 12, 0, 128)
  for (const [y, t] of [
    [0, '#fff3ba'],
    [0.34, '#e3ad40'],
    [0.54, '#ffdf76'],
    [1, '#bc7523'],
  ])
    g.addColorStop(y, t)
  c.lineWidth = 8
  c.strokeStyle = '#392819'
  c.strokeText(text, 0, 129)
  c.lineWidth = 2
  c.strokeStyle = '#ffe9a1'
  c.fillStyle = g
  c.strokeText(text, 0, 125)
  c.fillText(text, 0, 125)
}
export function factoryMaterials({ mat, texture }) {
  mat(
    'courtStone',
    texture(
      256,
      256,
      (c) => {
        c.fillStyle = '#cbbda8'
        c.fillRect(0, 0, 256, 256)
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < 8; i++) {
            const v = 218 + Math.round(8 * Math.cos(i * 321 + j * 244))
            c.fillStyle = 'rgb(' + v + ',' + (v - 3) + ',' + (v - 7) + ')'
            c.fillRect(i * 32, j * 32, 31, 31)
          }
      },
      true,
    ),
  )
  mat('limewash', texture(512, 512, plaster, true))
  mat('factoryPane', texture(192, 1024, panes))
  mat('heritageLetters', texture(2048, 224, lettering), { alphaTest: 0.38, emissive: 0x4e3004 })
}
