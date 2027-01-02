import { market } from './keraton-market'
import { palaceAxis, palacePoint as at } from './map.mjs'
import { stationKit } from './station-kit'

const ivory = 0xfff8e4,
  limestone = 0xd4cab5,
  blue = 0x185077,
  indigo = 0x103353
const gold = 0xf3b839,
  wood = 0x59331d,
  tile = 0x844230
const tau = Math.PI * 2

// Painted pediment, inspired by the sun, crescent and stars of Sri Radya Laksana.
function crest(c) {
  c.translate(256, 256)
  c.fillStyle = '#123a58'
  c.strokeStyle = '#ffca4f'
  c.lineWidth = 12
  c.beginPath()
  c.arc(0, 0, 244, 0, tau)
  c.fill()
  c.stroke()
  c.fillStyle = '#ffce51'
  for (let i = 0; i < 32; i++) {
    c.beginPath()
    c.moveTo(-10, 128)
    c.lineTo(0, i % 2 ? 212 : 183)
    c.lineTo(10, 128)
    c.fill()
    c.rotate(tau / 32)
  }
  c.beginPath()
  c.arc(0, 0, 119, 0, tau)
  c.stroke()
  c.beginPath()
  c.arc(0, 0, 94, 0.2, Math.PI - 0.2)
  c.arc(0, -42, 110, Math.PI - 0.57, 0.57, true)
  c.fill()
  c.font = 'bold 78px serif'
  c.textAlign = 'center'
  c.fillText('PB', 0, 19)
  c.font = 'bold 38px serif'
  c.fillText('✦', 0, -46)
}

export function keraton(kit) {
  const { quad, mat, texture, flag, tree } = kit
  const local = stationKit(at, ...palaceAxis, kit)
  const { point, beam, ground, block, solid, sign } = local
  mat('sunSeal', texture(512, 512, crest), { alphaTest: 0.45 })
  // North-facing signs are read from negative Z, opposite the station facades.
  function panel(x, y, z, w, h, key, side = -1) {
    const p = (s, j) => point(x + (side * s * w) / 2, y + j * h, z)
    quad(key, 0xffffff, p(-1, 0), p(1, 0), p(1, 1), p(-1, 1))
  }
  function finial(x, y, z, s = 1) {
    block(x, y, z, 0.52 * s, 0.22 * s, 0.52 * s, gold)
    for (const side of [-1, 1]) {
      beam([x, y + 0.18 * s, z], [x + 0.21 * side * s, y + 0.49 * s, z], 0.074 * s, gold)
      beam([x + 0.21 * side * s, y + 0.49 * s, z], [x, y + 0.96 * s, z], 0.068 * s, gold)
    }
    beam([x, y, z], [x, y + 1.32 * s, z], 0.058 * s, gold)
  }
  // Hipped roof with an open clerestory, steeper upper slope and ridge ornaments.
  function limasan(x, y, z, w, d, c = tile) {
    const h = d * 0.16
    const rim = (w, d, y) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => point(x + (i * w) / 2, y, z + (j * d) / 2))
    const tier = (width, depth, topW, topD, level, rise) => {
      const low = rim(width, depth, level),
        high = rim(topW, topD, level + rise)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        quad('roof', c, low[i], low[j], high[j], high[i], (i % 2 ? depth : width) / 2.1, Math.max(1, rise))
        kit.bar(low[i], high[i], 0.11, limestone)
        kit.bar(low[i], low[j], 0.145, wood)
      }
    }
    tier(w, d, w - 0.57 * d, 0.43 * d, y, h)
    block(x, y + h - 0.2, z, w - 0.58 * d, 0.85, d * 0.4, indigo)
    block(x, y + h + 0.13, z, w - 0.57 * d, 0.12, d * 0.41, gold)
    tier(w - 0.51 * d, d * 0.49, w - d * 0.88, 0.08, y + h + 0.52, h * 1.28)
    const top = y + 2.28 * h + 0.52
    block(x, top, z, w - 0.88 * d + 0.5, 0.32, 0.38, wood)
    for (const side of [-1, 1]) {
      const end = x + (side * (w - 0.88 * d)) / 2
      beam([end - side * 0.85, top + 0.2, z], [end + side * 0.5, top + 0.7, z], 0.1, gold)
      finial(end, top + 0.2, z)
    }
  }
  function column(x, z, h) {
    block(x, 0, z, 0.85, 0.45, 0.85, limestone)
    block(x, 0.45, z, 0.62, h - 0.45, 0.62, ivory)
    for (const y of [0.51, 1.38, h - 0.58, h - 0.25]) {
      block(x, y, z, 0.76, 0.17, 0.76, blue)
      block(x, y + 0.17, z, 0.78, 0.065, 0.78, gold)
    }
    block(x, h - 0.1, z, 1.02, 0.24, 1.02, ivory)
    solid(x, z, 0.83, 0.83)
  }
  function wall(x, z, w, d, h = 3.2) {
    block(x, 0, z, w, h, d, ivory)
    block(x, 0, z, w + 0.2, 0.66, d + 0.2, limestone)
    block(x, h - 0.28, z, w + 0.12, 0.14, d + 0.12, blue)
    block(x, h, z, w + 0.38, 0.18, d + 0.38, limestone)
    solid(x, z, w, d)
  }
  function hall(x, z, w, d) {
    block(x, 0, z, w, 0.8, d, limestone)
    block(x, 0.8, z, w, 0.22, d, ivory)
    block(x, 1, z + d / 2 - 6, w - 5, 5.6, 2, wood)
    for (let i = -5; i <= 5; i++) {
      const u = x + (i * w) / 12
      block(u, 1, z + d / 2 - 7.1, w / 13, 5.3, 0.3, blue)
      block(u, 1.6, z + d / 2 - 7.3, w / 14, 4.2, 0.22, wood)
      block(u, 5.1, z + d / 2 - 7.5, w / 15, 0.1, 0.12, gold)
      block(u, 1, z, 0.55, 6, 0.55, wood)
    }
    solid(x, z, w, d)
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 12; i++) column(x + (w * (i - 6)) / 12, z + s * (d / 2 - 0.45), 6.45)
      block(x, 6.42, z + (s * d) / 2, w + 2, 0.64, 1.1, blue)
      for (let i = -6; i <= 6; i++) {
        const u = x + (i * w) / 12
        for (const t of [-1, 1])
          beam([u, 5.1, z + (s * d) / 2], [u + t * 1.36, 6.39, z + (s * d) / 2], 0.105, wood)
        block(u, 1.58, z + s * (d / 2 + 0.01), 0.5, 4.35, 0.08, blue)
      }
      block(x, 6.53, z + (s * d) / 2, w + 2, 0.12, 1.18, gold)
    }
    limasan(x, 7, z, w + 4, d + 4)
  }
  function pagelaran() {
    ground(74, -174, 92, 11, -0.005, 0xffefd3, 'pavers')
    hall(74, -144, 69, 44)
    for (let i = 0; i < 6; i++) block(74, i * 0.17, -169 + i * 0.45, 20, 0.17, 5 - i * 0.45, ivory)
    solid(74, -169, 20, 5)
    for (const s of [-1, 1]) {
      column(74 + s * 8, -174, 5.6)
      flag(...at(74 + s * 11, -175), ...palaceAxis)
      for (let i = 0; i < 7; i++) {
        const x = 74 + s * (11 + 4 * i)
        block(x, 0, -168, 0.32, 1.54, 0.32, ivory)
        block(x, 1.54, -168, 0.43, 0.17, 0.43, gold)
      }
      wall(74 + s * 23, -168, 24, 0.26, 1)
    }
    limasan(74, 5.75, -170, 20, 12, 0x4c4640)
    sign('pagelaran', 'PAGELARAN  •  KARATON SURAKARTA', '#103650', '#ffdb79', 119)
    block(74, 4.37, -174, 16.6, 1.32, 0.48, blue)
    panel(74, 4.39, -174.25, 14.9, 1.27, 'pagelaran')
    panel(74, 6.1, -175.8, 2.4, 2.4, 'sunSeal')
  }
  function tower(x, z) {
    const ring = (r, y, i) =>
      point(x + r * Math.cos(((i + 0.5) * tau) / 8), y, z + r * Math.sin(((i + 0.5) * tau) / 8))
    function band(r, y, R, Y, c) {
      for (let i = 0; i < 8; i++)
        quad('flat', c, ring(r, y, i), ring(r, y, i + 1), ring(R, Y, i + 1), ring(R, Y, i))
    }
    for (let j = 0; j < 5; j++) {
      const y = 5.2 * j,
        r = 6 - j * 0.25
      band(r, y, r, y + 5.2, ivory)
      band(r + 0.06, y + 0.9, r + 0.06, y + 3.95, blue)
      for (let i = 0; i < 8; i++) {
        for (const t of [-0.5, 0, 0.5]) {
          const q = (k) => ring(t ? r + 0.17 : r * 0.944, k, i + 0.5 + t)
          kit.bar(q(y + 0.4), q(y + 4.84), t ? 0.24 : 0.12, ivory)
        }
      }
      band(r + 0.45, y + 4.5, r + 0.45, y + 4.85, indigo)
      band(r + 0.72, y + 4.86, r + 0.72, y + 5.08, gold)
      band(r + 0.72, y + 5.08, r - 0.25, y + 5.23, limestone)
    }
    band(6.4, 25.95, 3.6, 27.5, 0x384455)
    band(3.6, 27.5, 0.36, 31.2, indigo)
    finial(x, 31, z, 2.5)
  }
  // Kori Kamandungan Lor. The public approach ends at the closed doors.
  function kori() {
    ground(74, 21, 94, 45, 0.008, 0xfff6de, 'pavers')
    ground(74, 21, 8, 46, 0.022, 0xcfc5af)
    for (let j = 0; j < 19; j++) ground(74, j * 2, 8, 0.036, 0.028, 0xaca089)
    for (const side of [-1, 1]) {
      ground(74 + side * 4.1, 21, 0.21, 46, 0.024, 0x9b8559)
      for (const z of [6, 24]) {
        const x = 74 + side * 8
        block(x, 0, z, 2.8, 0.41, 1.3, limestone)
        block(x, 0.41, z, 2.95, 0.1, 1.45, ivory)
        block(x, 0.51, z, 2.65, 0.41, 1.15, 0x4c7338)
        kit.furniture.rectangle(...at(x, z), ...palaceAxis, 1.45, 0.71, 1)
        for (let j = -5; j <= 5; j++) {
          const u = x + j * 0.22
          block(u, 0.88, z + 0.3 * Math.cos(j), 0.14, 0.2, 0.13, j % 2 ? 0xb8231a : gold)
        }
      }
    }
    wall(66, 44, 194, 2, 4)
    wall(-31, 151, 2, 216)
    wall(163, 128, 2, 168)
    wall(130, 212, 66, 2)
    wall(97, 236, 2, 47)
    wall(33, 259, 130, 2)
    solid(33, 151, 128, 214)
    solid(130, 128, 66, 167)
    hall(69, 140, 80, 50)
    hall(5, 96, 46, 32)
    hall(21, 216, 58, 38)
    tower(51, 70)
    for (let i = 0; i < 14; i++) tree(...at(4 + i * 10, 183), 13 + Math.sin(i) * 3)
    for (const x of [70, 78]) kit.lamp(point(x, 0.3, 38), 'wash')
    sign('keraton', 'KARATON SURAKARTA HADININGRAT', '#11354a', '#ffdc83', 63)
    for (const side of [-1, 1]) {
      const x = 74 + side * 16
      for (const dx of [-6, 0, 6]) kit.lamp(point(x + dx, 0.3, 38), 'wash')
      block(x, 0, 43, 18, 5.8, 6, ivory)
      solid(x, 43, 18, 6)
      limasan(x, 5.86, 43, 19, 8, 0x493d32)
      for (let j = 0; j < 3; j++) {
        const u = x + 5 * (j - 1)
        block(u, 1, 39.95, 2.46, 3.7, 0.32, limestone)
        block(u, 1.21, 39.73, 2.1, 3.33, 0.25, blue)
        for (let k = -3; k <= 3; k++) block(u + k * 0.26, 1.21, 39.58, 0.065, 3.32, 0.09, indigo)
        for (const y of [1.45, 2.88, 4.23]) block(u, y, 39.53, 2.14, 0.073, 0.12, gold)
        block(u, 4.66, 39.8, 2.89, 0.18, 0.73, ivory)
      }
      for (let i = 0; i < 4; i++) column(x + 5 * (i - 1.5), 38.8, 5.53)
      block(x, 5.45, 38.8, 17, 0.43, 0.75, blue)
      block(x, 5.61, 38.8, 17.2, 0.1, 0.79, gold)
      for (let i = 0; i < 7; i++) {
        const u = 74 + side * (25 + i * 10)
        column(u, 43, 4.32)
        finial(u, 4.46, 43, 0.63)
      }
      flag(...at(74 + side * 9.7, 33), ...palaceAxis)
      for (const d of [7, 4.6]) {
        const u = 74 + side * d
        column(u, 37.8, 8.04)
        finial(u, 8.18, 37.8, 1.28)
      }
    }
    block(74, 0, 41.5, 15, 8, 6, ivory)
    solid(74, 41, 15, 6)
    for (let j = 0; j < 6; j++) {
      const y = 7.8 + j * 0.78,
        w = 14.7 - j * 2.18
      block(74, y, 41, w, 0.8, 6, ivory)
      block(74, y + 0.64, 41, w + 0.5, 0.21, 6.34, limestone)
      block(74, y + 0.54, 37.96, w, 0.095, 0.1, blue)
    }
    finial(74, 12.6, 41, 1.55)
    block(74, 0, 38.36, 8.25, 6.29, 0.36, indigo)
    for (let i = -3; i <= 3; i++) {
      block(74 + i * 1.1, 0.22, 38.13, 1.04, 5.72, 0.16, blue)
      for (const y of [0.6, 3.12]) block(74 + i * 1.1, y, 38, 0.81, 2.18, 0.15, indigo)
    }
    for (const y of [0.27, 2.99, 5.55]) block(74, y, 37.98, 8, 0.09, 0.13, gold)
    block(74, 6, 37.93, 10, 1.25, 0.24, blue)
    panel(74, 6.03, 37.8, 9.9, 1.14, 'keraton')
    panel(74, 7.38, 37.69, 3.8, 3.8, 'sunSeal')
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const u = 74 + side * (3 + i * 1.7),
          y = 7.4 - i * 0.37
        beam([u, y, 37.5], [u + side * 1.7, y - 0.37, 37.5], 0.15, gold)
      }
    }
  }
  function gading() {
    // A drive-through central vault flanked by smaller pedestrian arches.
    sign('gading', 'G A D I N G', '#1f4641', '#fce2a0', 106)
    for (const d of [-12, -5, 5, 12]) {
      const x = 45 + d
      wall(x, 710, 2, 4, 6.5)
      block(x, 6.5, 710, 2.6, 0.34, 4.6, ivory)
      for (const s of [-1, 1]) {
        block(x, 1, 710 + s * 2.04, 1.32, 3.4, 0.18, limestone)
        block(x, 1.2, 710 + s * 2.14, 1.06, 3, 0.08, ivory)
        block(x, 4.7, 710 + s * 2.04, 2.24, 0.28, 0.42, ivory)
      }
      finial(x, 6.84, 710)
    }
    for (const dx of [-8.5, 0, 8.5]) {
      const r = dx ? 2.5 : 4,
        h = dx ? 3.1 : 4.7,
        top = dx ? 6.55 : 9.8,
        x = 45 + dx
      const curve = (i, z, offset = 0) =>
        point(x + (r + offset) * Math.cos((i * tau) / 40), h + (r + offset) * Math.sin((i * tau) / 40), z)
      for (let i = 0; i < 20; i++) {
        const a = curve(i, 708),
          b = curve(i + 1, 708)
        quad('flat', limestone, a, b, curve(i + 1, 712), curve(i, 712))
        for (const z of [708, 712]) {
          const p = curve(i, z),
            q = curve(i + 1, z)
          quad('flat', ivory, p, q, [q[0], top, q[2]], [p[0], top, p[2]])
          kit.bar(curve(i, z, 0.16), curve(i + 1, z, 0.16), 0.14, blue)
        }
      }
      block(x, top, 710, r * 2 + 1.8, 0.38, 4.65, limestone)
      if (!dx) {
        for (const s of [-1, 1]) block(x + s * 4.5, 6.1, 710, 1, 3.7, 4, ivory)
        for (const s of [-1, 1]) panel(45, 9.02, 710 + s * 2.05, 4, 0.69, 'gading', s)
        block(45, 10.16, 710, 6, 0.59, 4, ivory)
        panel(45, 10.05, 707.89, 1.64, 1.64, 'sunSeal')
      }
    }
  }
  function banyan(x, z) {
    // Irregular aerial roots, spreading crown and the protective square railing.
    solid(x, z, 9.4, 9.4)
    tree(...at(x, z), 17, 14, true)
    for (let i = 0; i < 13; i++) {
      const t = (tau * i) / 13,
        c = Math.cos(t),
        s = Math.sin(t)
      beam([x + c * (1.7 + 0.6 * s), 0, z + s * 1.8], [x + c * 0.42, 4, z + s * 0.42], 0.26, 0x574432)
      beam([x + c * 0.4, 3.2, z + s * 0.4], [x + c * 5, 8, z + s * 5], 0.23, 0x453727)
      for (const d of [2.1, 2.6, 3.2])
        beam([x + d * c, 1 + Math.sin(i * d), z + d * s], [x + d * c, 7, z + d * s], 0.045, 0x695944)
    }
    for (const s of [-1, 1]) {
      for (const y of [0, 0.97]) {
        block(x, y, z + s * 4.5, 9.2, y ? 0.14 : 0.41, 0.22, y ? blue : ivory)
        block(x + s * 4.5, y, z, 0.22, y ? 0.14 : 0.41, 9.2, y ? blue : ivory)
      }
      for (let i = -4; i <= 4; i++) {
        block(x + i, 0.36, z + s * 4.5, 0.09, 0.65, 0.09, blue)
        block(x + s * 4.5, 0.36, z + i, 0.09, 0.65, 0.09, blue)
      }
      for (const t of [-1, 1]) {
        block(x + s * 4.5, 0, z + t * 4.5, 0.43, 1.45, 0.43, ivory)
        finial(x + s * 4.5, 1.45, z + t * 4.5, 0.43)
      }
    }
  }
  function lamp(x, z) {
    kit.furniture.circle(...at(x, z), 0.25, 4.8)
    block(x, 0, z, 0.47, 0.65, 0.47, limestone)
    beam([x, 0.55, z], [x, 4.5, z], 0.09, 0x133632)
    for (const y of [0.67, 1, 3.5, 4.46]) block(x, y, z, 0.28, 0.13, 0.28, gold)
    for (const s of [-1, 1]) {
      kit.lamp(point(x + s * 0.74, 4.57, z), 'lantern')
      beam([x, 3.54, z], [x + s * 0.74, 4.3, z], 0.05, 0x163331)
      block(x + s * 0.74, 4.29, z, 0.39, 0.56, 0.39, 0xffeab2)
      block(x + s * 0.74, 4.85, z, 0.56, 0.12, 0.56, 0x163331)
      finial(x + s * 0.74, 4.96, z, 0.25)
    }
  }
  // Split entrance at the north approach. Keep the full roadway clear.
  function gladag() {
    const x = 76.5,
      z = -465
    sign('gladag', 'G L A D A G', '#214053', '#f8d484', 116)
    for (const side of [-1, 1]) {
      const u = x + side * 8
      wall(u, z, 3.4, 3.1, 4.5)
      wall(u + side * 7, z, 11, 1.1, 2.25)
      for (let j = 0; j < 5; j++) {
        const y = 4.7 + j * 0.82,
          w = 3.85 - j * 0.61
        block(u, y, z, w, 0.78, w, ivory)
        block(u, y + 0.61, z, w + 0.25, 0.23, w + 0.25, limestone)
        block(u, y + 0.51, z, w + 0.06, 0.09, w + 0.06, blue)
      }
      finial(u, 8.84, z, 1.17)
      panel(u, 2.2, z - 1.57, 2.18, 0.62, 'gladag')
      panel(u, 3, z - 1.57, 1.02, 1.02, 'sunSeal')
      for (let i = 1; i <= 3; i++) {
        const a = u + side * 4 * i
        column(a, z, 3.8 - i * 0.31)
        finial(a, 4 - i * 0.31, z, 0.68)
      }
      for (const d of [20, 30, 40]) tree(...at(x + side * 13, z + d), 10, 6)
    }
  }

  // Southern pavilion and boundary across from the north edge of the square.
  function southCourt() {
    hall(45, 437, 40, 21)
    for (const side of [-1, 1]) {
      wall(45 + side * 31, 451, 52, 1.1, 2.44)
      for (let i = 1; i < 7; i++) {
        const x = 45 + side * (5 + i * 8)
        column(x, 451, 3.2)
        finial(x, 3.38, 451, 0.65)
        if (i % 2) tree(...at(x, 458), 10)
      }
      column(45 + side * 5, 451, 5)
      flag(...at(45 + side * 8, 455), ...palaceAxis)
    }
    limasan(45, 5.14, 451, 14, 7, 0x563933)
    block(45, 0, 451, 9.5, 5, 1, blue)
    solid(45, 451, 10, 1)
    for (let i = -8; i <= 8; i++) block(45 + i * 0.53, 0.47, 451.55, 0.4, 3.54, 0.16, indigo)
    panel(45, 4.22, 451.62, 1.55, 1.55, 'sunSeal', 1)
  }
  function squares() {
    mat(
      'palaceField',
      texture(
        1024,
        1024,
        (c) => {
          c.fillStyle = '#93a368'
          c.fillRect(0, 0, 1024, 1024)
          for (let i = 0; i < 42000; i++) {
            const x = (i * 787.4) % 1024,
              z = (i * 793.25) % 1024
            c.fillStyle = i % 3 ? '#5c703c11' : '#e7c78222'
            c.fillRect(x, z, Math.sin(i * 3) * 43, Math.cos(i * 4) * 36)
          }
          for (let i = 0; i < 65000; i++) {
            c.fillStyle = i % 2 ? '#e1d3a963' : '#48492142'
            c.fillRect((i * 733) % 1024, (i * i * 17 + Math.sin(i) * 937) % 1024, 2, 2)
          }
        },
        true,
      ),
    )
    ground(74, -293, 180, 224, -0.009, 0xfff0d2, 'palaceField')
    ground(49, 572, 128, 192, 0.006, 0xf9f4dd, 'palaceField')
    ground(45, 572, 5, 192, 0.019, 0xd3bf90)
    ground(49, 567, 128, 4, 0.016, 0xd3bf90)
    ground(74, -191, 15, 19, 0.016, 0xcdb88f)
    for (const side of [-1, 1]) {
      banyan(74 + side * 17, -311)
      banyan(45 + side * 16, 583)
      for (const d of [12, 28]) {
        lamp(74 + side * d, 6)
        lamp(74 + side * d, 29)
        lamp(74 + side * d, -188)
        lamp(45 + side * d, 665)
      }
      for (let i = 0; i < 9; i++) {
        tree(...at(74 + side * 84, -230 - i * 21), 11 + 2 * Math.sin(i))
        tree(...at(49 + side * 58, 487 + i * 21), 12 + 2 * Math.cos(i))
      }
      for (const d of [18, 35, 52]) {
        for (const z of [485, 658]) tree(...at(49 + side * d, z), 13, 8, d === 18)
        tree(...at(74 + side * d, -393), 12)
      }
      for (const x of [19, 31, 43]) {
        tree(...at(74 + side * x, 15), 12, 7, x === 19)
        tree(...at(74 + side * x, -190), 11, 7, x === 19)
      }
      for (const z of [691, 705, 722]) tree(...at(45 + side * 19, z), 13, 8, z === 705)
      for (let i = 0; i < 9; i++) tree(...at(74 + side * 76, 12 + i * 18), 11 + Math.cos(i) * 3)
    }
  }
  market(kit, local, panel)
  squares()
  gladag()
  southCourt()
  pagelaran()
  kori()
  gading()
}
