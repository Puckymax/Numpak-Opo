// Shared surface details for the roughly 2 km stretch of Slamet Riyadi.
// Keep this stream separate from the generator that places shops and pedestrians.
export function avenue({ mat, texture, quad, strip, mainAt, foliage }) {
  let state = 417
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  // A broad, slightly mottled penumbra under the tree line. The shadow camera
  // handles individual leaves close to the player. This layer also works beyond it.
  const shade = texture(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 22, 256, 256, 255)
    g.addColorStop(0, '#101a29c7')
    g.addColorStop(0.5, '#101929a1')
    g.addColorStop(1, '#11192900')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 240; i++) {
      const a = random() * 512,
        b = random() * 512
      for (let j = 0; j < 16; j++) {
        c.fillStyle = 'rgba(0,0,0,' + (0.11 + random() * 0.49) + ')'
        c.beginPath()
        c.ellipse(
          a + random() * 47,
          b + random() * 38,
          2 + random() * 6,
          1 + random() * 3,
          random() * 3,
          0,
          Math.PI * 2,
        )
        c.fill()
      }
    }
  })
  mat('shade', shade, { transparent: true, depthWrite: false, opacity: 0.53 })
  // A different underside to break the silhouette of the two crossing tree planes.
  const crown = texture(768, 384, (c) => {
    c.drawImage(foliage.image, 0, 0, foliage.image.width, foliage.image.height * 0.71, 0, 0, 768, 384)
    c.globalCompositeOperation = 'destination-in'
    const g = c.createLinearGradient(0, 225, 0, 384)
    g.addColorStop(0, '#000')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 384)
  })
  mat('canopy', crown, { alphaTest: 0.48 })
  function canopy(x, z, h, r, rot) {
    const tone = [0x8fae94, 0x829d7c, 0xacc493, 0x91af89][Math.abs(Math.floor(x)) % 4]
    const a = Math.cos(rot),
      b = Math.sin(rot)
    const p = (d, y, s) => [x + r * (a * d - b * s), h * y, z + r * (b * d + a * s)]
    // Tilt the leafy plane over the road, leaving the lower trunk and shops visible.
    quad('canopy', tone, p(-1, 0.44, 0.45), p(1, 0.44, 0.45), p(1, 0.87, -0.52), p(-1, 0.87, -0.52))
    strip(x + r * 0.24, z - r * 0.22, a, b, -r * 1.29, 0, 2.58 * r, 2.13 * r, 0.057, 0xffffff, 'shade')
    strip(x, z, 1, 0, -1.75, 0, 3.5, 3.5, 0.06, 0xffffff, 'shade')
  }
  const worn = texture(256, 64, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 256, 64)
    c.fillStyle = '#b9b4a9'
    c.fillRect(0, 0, 256, 4)
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = random() < 0.5 ? '#43393149' : '#443c361c'
      c.fillRect(random() * 256, random() * 64, random() ** 3 * 7 + 0.6, random() * 3 + 0.4)
    }
    c.fillStyle = '#342f2c70'
    for (const x of [0, 254]) c.fillRect(x, 0, 2, 64)
  })
  mat('kerb', worn)
  function kerb(X, side, south) {
    const s = side < 0 ? -7.34 : south - 0.52
    const p = (d, offset, y) => {
      const [x, z] = mainAt(X + d, s + side * offset)
      return [x, y, z]
    }
    for (let j = 0; j < 4; j++) {
      const tint = j % 2 ? 0xe7e2d7 : 0x343536
      const face = (w, h, v, k) =>
        quad('kerb', tint, p(j, w, h), p(j + 1, w, h), p(j + 1, v, k), p(j, v, k))
      face(0, 0.003, 0, 0.172)
      face(0, 0.172, 0.046, 0.21)
      face(0.046, 0.21, 0.425, 0.21)
      face(0.425, 0.21, 0.425, 0.005)
    }
    for (const d of [0, 4])
      quad('kerb', 0x76746e, p(d, 0, 0.004), p(d, 0.425, 0.004), p(d, 0.425, 0.207), p(d, 0, 0.172))
  }
  return { canopy, kerb }
}
