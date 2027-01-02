import { counterPose } from './src/warung-poses.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { stalls, cart } from './src/angkringan.mjs'
import { busStops } from './src/bus-sim.mjs'

test('Ten different menus stay on their surveyed game plots, clear of the BST stops', () => {
  assert.deepEqual(
    stalls.map((s) => s.X),
    [-747, -448, -221, -103, 65, 168, 246, 405, 593, 752],
  )
  assert.equal(new Set(stalls.map((s) => s.name)).size, 10)
  for (const { X } of stalls) for (const stop of busStops) assert(Math.abs(stop.X - X) > 10)
})

test('Carts share one sign atlas, keep fittings within the awning and bound distant geometry', () => {
  for (const i of stalls.keys()) {
    let signs = 0,
      bulbs = 0,
      near = 0,
      far = 0
    function vertex([x, y, z]) {
      assert(Math.abs(x) <= 1.28 && Math.abs(z) <= 1.23 && y >= 0 && y < 2.85)
    }
    cart(
      {
        at: (...p) => p,
        tube(a, b) {
          vertex(a)
          vertex(b)
          far += 8
        },
      },
      i,
      {
        tri(m, color, a, b, c, uv) {
          if (m === 'fine') {
            ;[a, b, c].forEach(vertex)
            near++
            return
          }
          assert.equal(m, 'name-stalls')
          for (const p of [a, b, c]) vertex(p)
          for (let k = 0; k < 6; k += 2) {
            const col = Math.floor(uv[k] * 2),
              row = Math.floor((1 - uv[k + 1]) * 5)
            assert.equal(col + row * 2, i)
          }
          signs++
          far++
        },
        quad(m, color, ...points) {
          if (m !== 'shade') points.forEach(vertex)
          if (m === 'fine') near += 2
          else far += 2
        },
        bar(a, b, r, c, m) {
          assert.equal(m, 'fine')
          vertex(a)
          vertex(b)
          near += 8
        },
        lamp(point, kind) {
          vertex(point)
          assert.equal(kind, 'bulb')
          bulbs++
        },
      },
    )
    assert.equal(bulbs, 2)
    assert.equal(signs, 12)
    assert(far < 180 && near < 800, JSON.stringify({ i, near, far }))
  }
})

test('Counter poses preserve a continuous wrist path and keep each prop in hand', () => {
  const props = {
    stir: 'spoon',
    pack: 'parcel',
    sip: 'glass',
    taste: 'skewer',
    order: null,
    screen: 'screen',
  }
  for (const [action, prop] of Object.entries(props)) {
    for (const side of [-1, 1]) {
      let last = counterPose(action, side, 0, 9)
      let low = Infinity,
        high = -Infinity
      for (let step = 1; step <= 800; step++) {
        const hand = counterPose(action, side, step / 100, 9)
        assert.equal(hand[3], side === 1 ? prop : last[3])
        assert(Math.hypot(hand[0] - last[0], hand[1] - last[1], hand[2] - last[2]) < 0.005)
        assert(Math.hypot(hand[0], hand[1] - 0.485, hand[2] - 0.2 * side) < 0.65)
        low = Math.min(low, hand[1])
        high = Math.max(high, hand[1])
        last = hand
      }
      if (side === 1 && (action === 'sip' || action === 'taste')) assert(low < 0.31 && high > 0.52)
    }
  }
})
