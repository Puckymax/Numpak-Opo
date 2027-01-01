import { palaceAxis, palacePoint as at } from './map.mjs'
import { vendors, benches } from './keraton-layout.mjs'

const red = 0xb42720,
  green = 0x166055,
  yellow = 0xffbb29,
  cream = 0xfff2ca
const wood = 0x874325,
  iron = 0x223538
const tau = Math.PI * 2

export function market(kit, local, panel) {
  const { sign } = local
  const menus = ['ES DAWET', 'SERABI SOLO', 'TAHU KUPAT', 'WEDANG RONDE']
  for (const [i, text] of menus.entries())
    sign('pasar' + i, text, i % 2 ? '#982c1b' : '#0e544c', '#fff6cd', 145)

  streetCarts(kit, local, panel, at, palaceAxis, vendors)
  const { block, ground } = local
  const { furniture } = kit

  for (const [x, z] of benches) {
    furniture.rectangle(...at(x, z), ...palaceAxis, 1.43, 0.37, 1.1)
    for (const s of [-1, 1]) {
      block(x + s, 0, z, 0.24, 0.5, 0.56, iron)
      block(x + s, 0.5, z - 0.28, 0.09, 0.61, 0.09, iron)
    }
    for (let k = -1; k <= 1; k++) {
      block(x, 0.48, z + 0.2 * k, 2.8, 0.09, 0.18, wood)
      if (k >= 0) block(x, 0.8 + 0.19 * k, z - 0.28, 2.8, 0.16, 0.08, wood)
    }
    ground(x, z, 4, 1.9, 0.04, 0xffffff, 'shade')
  }
}

export function streetCarts(kit, local, panel, project, axis, stops) {
  const { point, block, beam, ground } = local
  const { tri, quad, furniture } = kit
  function cart(x, z, dir, i) {
    const paint = [green, red, 0x305f92, 0xbd5020][i % 4]
    const p = (u, y, v) => point(x + u, y, z + v * dir)
    furniture.rectangle(...project(x, z), ...axis, 1.13, 0.48, 2)
    ground(x, z, 4, 3, 0.041, 0xffffff, 'shade')
    block(x, 0.42, z, 1.88, 0.62, 0.79, paint)
    block(x, 1.04, z, 2.18, 0.1, 0.97, wood)
    block(x, 0.41, z, 2, 0.1, 0.87, yellow)
    panel(x, 0.55, z - dir * 0.41, 1.72, 0.42, 'pasar' + (i % 4), -dir)
    // Spoked pushcart wheels and the glass case with trays of snacks.
    for (const side of [-1, 1]) {
      const u = 1.01 * side
      const wheel = (a) => [x + u, 0.37 + 0.35 * Math.sin(a), z + 0.35 * Math.cos(a)]
      for (let j = 0; j < 16; j++) {
        beam(wheel((tau * j) / 16), wheel((tau * (j + 1)) / 16), 0.04, iron)
        if (!(j % 2)) beam(wheel((tau * j) / 16), [x + u, 0.37, z], 0.012, cream)
      }
      block(x + side * 0.86, 1.12, z, 0.06, 0.85, 0.06, wood)
      block(x - 0.37 + side * 0.4, 1.12, z - dir * 0.31, 0.044, 0.53, 0.044, cream)
    }
    for (const level of [1.14, 1.38]) {
      block(x - 0.37, level, z, 0.88, 0.04, 0.68, cream)
      for (let j = 0; j < 5; j++)
        block(
          x - 0.69 + 0.16 * j,
          level + 0.04,
          z - dir * 0.13,
          0.134,
          0.09,
          0.27,
          level === 1.14 ? yellow : 0x80aa4a,
        )
    }
    block(x - 0.37, 1.65, z, 0.91, 0.08, 0.71, paint)
    for (let j = 0; j < 3; j++) {
      block(x + 0.24 + j * 0.19, 1.13, z, 0.15, 0.26, 0.15, [0xb12c14, 0xf6b64d, green][j])
      block(x + 0.24 + j * 0.19, 1.39, z, 0.09, 0.08, 0.09, cream)
    }
    beam([x, 1, z + dir * 0.38], [x, 2.74, z + dir * 0.38], 0.037, wood)
    const rim = (j, y) => p(1.8 * Math.cos((j * tau) / 16), y, 0.38 + 1.8 * Math.sin((j * tau) / 16))
    for (let j = 0; j < 16; j++) {
      const c = j % 2 ? cream : paint
      tri('flat', c, rim(j, 2.14), rim(j + 1, 2.14), p(0, 2.75, 0.38))
      quad('flat', c, rim(j, 2.14), rim(j + 1, 2.14), rim(j + 1, 1.99), rim(j, 1.99))
    }
    block(x, 2.71, z + dir * 0.38, 0.14, 0.15, 0.14, yellow)
  }
  stops.forEach(([x, z, dir], i) => cart(x, z, dir, i))
}
