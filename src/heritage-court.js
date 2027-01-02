import { heritagePoint as at, heritageAxis } from './heritage-layout.mjs'
import { collection } from './heritage-cars'

const dark = 0x27282b,
  marble = 0xe4ded0,
  white = 0xfbf8ed,
  tau = 2 * Math.PI

export function courtyard(local, kit) {
  const { point: p, beam, block, solid, ground } = local
  const { quad, tri, furniture } = kit
  // The arched walk stops short of the east turn into the court.
  ground(-15.1, 32, 8, 64, 0.024, 0xd5ccbd, 'pavers')
  block(-18.8, 0, 32, 0.42, 4.3, 64, marble)
  solid(-18.8, 32, 0.42, 64)
  for (const [y, w, h, c] of [
    [4.1, 8.2, 0.2, white],
    [4.3, 8, 0.8, marble],
    [5.1, 8.34, 0.19, white],
  ])
    block(-15, y, 32, w, h, 64, c)
  for (let z = 2; z <= 62; z += 6) {
    const x = -11.7
    for (const [y, w, h, c] of [
      [0, 0.79, 0.62, marble],
      [0.62, 0.62, 2.18, white],
      [2.8, 0.84, 0.15, marble],
      [2.95, 1, 0.23, white],
    ])
      block(x, y, z, w, h, w, c)
    solid(x, z, 0.69, 0.69)
    if (z === 62) break
    const arch = (j, u, dy = 0) =>
      p(x + u, 3 + Math.sin((j * Math.PI) / 10) + dy, z + 3 - 2.76 * Math.cos((j * Math.PI) / 10))
    for (let j = 0; j < 10; j++) {
      const top = (k) => p(x + 0.23, 4.22, z + 3 - 2.76 * Math.cos((k * Math.PI) / 10))
      quad('flat', white, arch(j, 0.23), arch(j + 1, 0.23), top(j + 1), top(j))
      quad('flat', marble, arch(j, 0.23), arch(j + 1, 0.23), arch(j + 1, -0.23), arch(j, -0.23))
      quad('flat', marble, arch(j, 0.31), arch(j + 1, 0.31), arch(j + 1, 0.31, 0.14), arch(j, 0.31, 0.14))
    }
  }
  // Stack tapered rings for turned stone bases and flared lamp housings.
  function turn(x, z, n, profile) {
    const v = (i, y, r) => p(x + Math.sin((i * tau) / n) * r, y, z + Math.cos((i * tau) / n) * r)
    for (let j = 1; j < profile.length; j++) {
      const [y, r] = profile[j - 1],
        [h, w, c] = profile[j]
      for (let i = 0; i < n; i++) quad('flat', c, v(i, y, r), v(i + 1, y, r), v(i + 1, h, w), v(i, h, w))
    }
  }
  function lamp(x, z) {
    turn(x, z, 8, [
      [0, 0.28],
      [0.14, 0.28, dark],
      [0.24, 0.18, dark],
      [0.9, 0.12, dark],
      [1, 0.16, dark],
      [1.09, 0.085, dark],
      [3.55, 0.064, dark],
    ])
    for (let i = 0; i < 5; i++) {
      const dx = Math.cos((i * tau) / 4),
        dz = Math.sin((i * tau) / 4)
      const X = x + (i === 4 ? 0 : dx * 0.76),
        Z = z + (i === 4 ? 0 : dz * 0.76),
        y = i === 4 ? 3.55 : 3.08
      if (i !== 4) {
        const arm = (t) => [x + dx * 0.76 * t, 2.46 + 0.62 * t + 0.22 * Math.sin(t * tau), z + dz * 0.76 * t]
        for (let j = 0; j < 6; j++) beam(arm(j / 6), arm((j + 1) / 6), 0.047, dark)
        beam([x, 2.16, z], [X, 2.81, Z], 0.043, dark)
      }
      kit.lamp(local.point(X, y + 0.31, Z), 'lantern')
      turn(X, Z, 6, [
        [y, 0.035],
        [y + 0.11, 0.15, dark],
        [y + 0.51, 0.235, 0xffedba],
        [y + 0.54, 0.27, dark],
        [y + 0.69, 0.088, dark],
        [y + 0.86, 0, dark],
      ])
      for (let j = 0; j < 6; j++) {
        const dx = Math.sin((tau * j) / 6),
          dz = Math.cos((tau * j) / 6)
        beam(
          [X + 0.15 * dx, y + 0.11, Z + 0.15 * dz],
          [X + 0.235 * dx, y + 0.52, Z + 0.235 * dz],
          0.023,
          dark,
        )
      }
    }
    furniture.circle(...at(x, z), 0.23, 4.2)
    ground(x, z, 1.6, 1.6, 0.036, 0xffffff, 'shade')
  }
  function palm(x, z, y, scale) {
    for (let j = 0; j < 29; j++) {
      const a = j * 2.4 + z,
        dx = Math.cos(a),
        dz = Math.sin(a),
        rise = 0.52 + (j % 7) * 0.15
      const leaf = (t, d) => {
        const r = scale * t * (1.62 - rise * 0.59)
        return p(
          x + r * dx - d * dz,
          y + scale * (rise * t + 0.39 * Math.sin(Math.PI * t) - 0.08 * Math.abs(d)),
          z + r * dz + d * dx,
        )
      }
      const color = [0x486a28, 0x23471e, 0x335922, 0x839335][j % 4]
      for (let k = 0; k < 5; k++) {
        const t = k / 5
        quad('flat', color, leaf(t, -0.04), leaf(t, 0.04), leaf(t + 0.2, 0.04), leaf(t + 0.2, -0.04))
        for (const s of [-1, 1])
          tri('flat', color, leaf(t, 0), leaf(t + 0.23, 0), leaf(t + 0.29, s * (0.19 - 0.12 * t) * scale))
      }
    }
  }
  for (const z of [12, 24, 36, 48, 60]) {
    const x = -6.35
    furniture.circle(...at(x, z), 1.65, 0.52)
    furniture.circle(...at(x, z), 0.84, 2)
    ground(x, z, 5.8, 5.8, 0.031, 0xffffff, 'shade')
    turn(x, z, 24, [
      [0, 1.65],
      [0.14, 1.65, 0x827d74],
      [0.16, 1.38, white],
      [0.43, 1.32, marble],
      [0.5, 1.41, white],
      [0.52, 1.15, marble],
      [0.51, 0, 0x475924],
    ])
    palm(x, z, 0.51, 1.16)
  }
  for (const z of [6, 18, 30, 42, 54]) lamp(-5.44, z)
  for (const x of [-10.6, 15.95]) {
    for (const z of [10, 30, 50]) {
      block(x, 0, z, 0.85, 0.39, 18, marble)
      furniture.rectangle(...at(x, z), ...heritageAxis, 0.45, 9, 1)
      for (let j = 0; j < 29; j++) {
        const v = z - 8.4 + j * 0.6
        block(x, 0.39, v, 0.74, 0.55 + 0.12 * Math.cos(v), 0.63, [0x486724, 0x668631, 0x668028][j % 3])
        if (j % 5 === 0) palm(x, v, 0.6, 0.6)
      }
    }
  }
  for (let z = 6; z <= 64; z += 9) kit.flag(...at(16.44, z), -heritageAxis[0], -heritageAxis[1])
  for (let z = 8; z < 69; z += 13) kit.tree(...at(-22, z), 11, 8, true)
  for (const x of [5, -6, 12, -12]) kit.tree(...at(x, 79), 9, 7, true)
  collection(local, kit)
}
