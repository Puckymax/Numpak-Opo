import test from 'node:test'
import assert from 'node:assert/strict'
import { grow } from './src/trembesi.mjs'

function sample(x, h = 15, wide = 10) {
  const limbs = [],
    leaves = []
  grow(
    { x, z: 18, h, wide, rot: 1 },
    (...args) => limbs.push(args),
    (...args) => leaves.push(args),
  )
  return { limbs, leaves }
}

test('Trembesi uses a private stable seed and varies by position', () => {
  const a = sample(142)
  const b = sample(143)
  assert.deepEqual(sample(142), a)
  assert.notDeepEqual(a.leaves[0].slice(1), b.leaves[0].slice(1))
})

test('Foliage stays in the street envelope and every cluster has a tapered twig', () => {
  for (const [wide, h] of [
    [5.1, 18.2],
    [6.5, 11.4],
    [15, 18.2],
  ]) {
    for (let x = -1090; x < 960; x += 16) {
      const { limbs, leaves } = sample(x, h, wide)
      assert.equal(leaves.length, 64)
      assert.equal(limbs[0][2], Math.min(0.39, h * 0.027))
      const tips = new Set()
      for (const [p, q, r, s] of limbs) {
        assert.ok(r > s && s > 0 && p.y < q.y)
        if (p.y < 2.8) assert.equal(p.x, q.x)
        tips.add(q)
      }
      for (const [tip, angle, w, v] of leaves) {
        assert.ok(tips.has(tip) && Number.isFinite(angle) && w > 0 && v > 0)
        assert.ok(tip.y + v <= h && tip.y - v > 4)
        assert.ok(Math.hypot(tip.x - x, tip.z - 18) + Math.hypot(w, v) <= wide + 1e-8)
      }
    }
  }
})
