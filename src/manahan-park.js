import { FrontSide } from 'three'
import { stadiumPoint as at, stadiumAxis } from './map.mjs'
import { stationKit } from './station-kit'

const [a, b] = stadiumAxis
const ivory = 0xf7eed9, steel = 0x35414a, green = 0x739845
const bikeColors = [0x172231, 0xb32324, 0xb8c4cc, 0x173554, 0x29302b]

export function sportsPark(kit) {
  const { tree, flag, parked, furniture } = kit
  // As in the station kit, these blocks wind inward. Cast from the inner
  // face to avoid striped self-shadows on the planters and bench slats.
  kit.mat('parkBlock', null, { shadowSide: FrontSide })
  const { point, block, solid, beam, ground, sign, face } = stationKit(at, a, b, kit, 'parkBlock')
  function lamp(x, z) {
    kit.lamp(point(x, 6.96, z + 2), 'road')
    const foot = [x, 0, z]
    beam(foot, [x, 7, z], .11, steel)
    beam([x, 6.2, z], [x, 7.2, z + 1.9], .08, steel)
    block(x, 7.05, z + 2, .58, .18, 1.26, steel)
    block(x, 7, z + 2, .5, .06, 1.1, ivory)
    furniture.circle(...at(x, z), .14, 7)
  }
  function bench(x, z) {
    for (const dx of [-1, 1]) block(x + dx, 0, z, .16, .48, .5, steel)
    for (let i = 0; i < 3; i++) {
      block(x, .42, z + i * .2 - .2, 2.7, .07, .18, 0x954925)
      block(x, .56 + i * .16, z - .32, 2.7, .14, .065, 0xa45932)
    }
    solid(x, z, 2.7, .78)
  }
  function garden(x, z, w) {
    block(x, 0, z, w, .39, 3.1, 0xb4aea2)
    block(x, .39, z, w - .35, .12, 2.76, 0x54772e)
    solid(x, z, w, 3.1)
    for (let d = -w / 2 + 1; d < w / 2; d += 1.2) {
      block(x + d, .51, z, 1.1, .24 + .1 * Math.cos(d), 1.7, d > 0 ? 0x8f3935 : 0x688332)
    }
    for (let d = -w / 2 + 4; d <= w / 2 - 3; d += 10) tree(...at(x + d, z), 10 + 2 * Math.sin(d), 8)
  }
  // Broad plaza, paired ticket pavilions and shaded motorbike bays.
  sign('ticket', 'LOKET     •     TIKET', '#972630', '#ffefcd', 83)
  sign('training', 'LAPANGAN LATIHAN', '#18504d', '#ffffff', 84)
  sign('sports', 'TENIS     •     MANAHAN', '#1f4459', '#ffffff', 76)
  sign('stadiumExit', 'KELUAR     ↑     Jl. Adi Sucipto', '#125849', '#ffffff', 64)
  face(0, 4.4, 112, -10, 1.42, 0xffffff, 'stadiumExit')
  for (const side of [-1, 1]) {
    const x = 36 * side
    ground(35 * side, 133, 65, 29, .001, 0xe2ddcd, 'pavers')
    garden(21 * side, 131, 21)
    garden(65 * side, 126, 29)
    bench(14 * side, 133)
    bench(26 * side, 133)
    lamp(12.5 * side, 137)
    lamp(54 * side, 137)
    for (const dx of [7, 10, 13]) flag(...at(dx * side, 121), a, b)
    block(x, 0, 121, 11, 3.7, 5.8, ivory)
    solid(x, 121, 11, 5.8)
    block(x, 3.65, 122, 13, .52, 9, 0x8e322a)
    face(x, 3.32, 126.54, 10, 1.04, 0xffffff, 'ticket')
    for (const dx of [-4, -2, 0, 2, 4]) {
      block(x + dx, 1.03, 123.99, 1.8, 1.74, .13, 0x23404c)
      block(x + dx, 1.04, 124.18, 1.92, .12, .51, steel)
    }
    for (const dx of [-5.7, 5.7]) {
      block(x + dx, 0, 126, .28, 3.8, .28, steel)
      solid(x + dx, 126, .28, .28)
    }
    ground(side * 68, 140, 25, 10, .005, 0x929393, 'asphalt')
    for (let i = 0; i < 17; i++) {
      const u = side * (57 + i * 1.3)
      ground(u, 138, .08, 3.2, .016, ivory)
      if (i % 5 !== 1 && i < 16)
        parked(...at(u + side * .65, 138), a, b, Math.PI / 2, bikeColors[i % 5])
    }
    for (let z = -96; z <= 96; z += 12) {
      tree(...at(side * 103, z), 11 + Math.cos(z) * 2)
      if (z % 36 === 0) lamp(side * 110, z)
    }
    for (let x = 12; x <= 82; x += 10) tree(...at(side * x, -130), 10 + Math.sin(x) * 2)
    for (let x = 15; x <= 145; x += 10) {
      if (side > 0 && x >= 31 && x <= 54) continue
      tree(...at(side * x, 168), 10 + Math.sin(x) * 2)
    }
    ground(side * 93, 0, 8, 180, -.013, green)
    ground(side * 54, -130, 84, 7, -.012, green)
  }

  // West practice ground, two tennis courts and a tree-lined perimeter path.
  ground(-211, 0, 155, 286, -.018, green)
  ground(-213, 6, 142, 256, -.01, 0xe2ddcd, 'pavers')
  ground(-212, -54, 123, 121, .004, 0x49853e)
  function lines(x, z, width, length) {
    for (const side of [-1, 1]) {
      ground(x + side * width / 2, z, .13, length, .016, ivory)
      ground(x, z + side * length / 2, width, .13, .016, ivory)
    }
    ground(x, z, width, .12, .016, ivory)
  }
  lines(-212, -54, 68, 105)
  for (const side of [-1, 1]) {
    const z = -54 + side * 52.5
    for (const dx of [-3.66, 3.66]) {
      beam([-212 + dx, 0, z], [-212 + dx, 2.44, z], .085, ivory)
      furniture.circle(...at(-212 + dx, z), .08, 2.45)
    }
    beam([-215.66, 2.44, z], [-208.34, 2.44, z], .08, ivory)
    for (let i = -126; i <= 126; i += 12) tree(...at(-211 + side * 74, i), 9 + 2 * Math.sin(i))
    const x = -211 + side * 10
    ground(x, 42, 19.8, 38, .003, 0x34755f)
    ground(x, 42, 10.97, 23.77, .008, 0x356994)
    lines(x, 42, 10.97, 23.77)
    for (const end of [-1, 1]) {
      ground(x + end * 4.115, 42, .09, 23.77, .016, ivory)
      ground(x, 42 + end * 6.4, 8.23, .09, .016, ivory)
    }
    ground(x, 42, .09, 12.8, .016, ivory)
    block(x, .91, 42, 13, .06, .08, ivory)
    face(x, .04, 42, 13, .87, 0x323c45, 'goalNet', 13)
    solid(x, 42, 13, .08)
    bench(x, 66)
  }
  for (const [x, z, label] of [[-212, 12, 'training'], [-211, 70, 'sports']]) {
    for (const dx of [-4.7, 4.7]) {
      block(x + dx, 0, z, .16, 3.61, .16, steel)
      solid(x + dx, z, .16, .16)
    }
    face(x, 2.4, z + .1, 10, 1.4, 0xffffff, label)
  }
  for (let x = -270; x < -150; x += 14) {
    garden(x, 98, 12)
    tree(...at(x, -131), 13)
  }
}
