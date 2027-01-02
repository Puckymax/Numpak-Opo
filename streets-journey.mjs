import assert from 'node:assert/strict'

// Survey cameras only. No HUD, fixed minute, weather and walking phase.
export async function streetViews(p, shots) {
  await p.addStyleTag({ content: 'body > :not(#game){visibility:hidden!important}' })
  const stalls = await p.evaluate(() => journey.world.stalls)
  assert.equal(stalls.length, 10)
  const overlaps = await p.evaluate(() => {
    const { mainAt, blocked, furniture, stalls } = journey.world
    const bad = []
    for (const X of stalls) {
      for (let i = -5; i <= 5; i++)
        for (let j = -60; j <= -44; j++) {
          const [x, z] = mainAt(X + i / 4, j / 4)
          // Sample the cart, both customers and the pedestrian strip in front.
          if (blocked(x, z, 0.29) || (j >= -49 && furniture.blocked(x, z, 0.29))) bad.push([X, i, j])
        }
    }
    return bad
  })
  assert.deepEqual(overlaps, [])
  const views = process.env.STALLS
    ? [
        ...stalls.map((x, i) => ['lapak-' + i, [x + (i % 2 ? 1.25 : -1.25), -10, 1.59], [x, -13.65, 1.34]]),
        ['saji', [168.04, -11.91, 1.58], [168, -13.62, 1.27]],
        ['pembeli', [66.86, -12.46, 1.54], [65, -12.4, 1.36]],
        ['lampu', [246.1, -9.86, 1.48], [246, -13.7, 1.44], 1130],
        ['malam', [169.56, -10.32, 1.54], [168, -13.75, 1.34], 1210],
      ]
    : [
        ['angkringan', [165, -10, 1.55], [168, -13.85, 1.4]],
        ['tenda', [246.8, -9, 1.55], [246, -13.6, 1.4], 1120],
        ['warung', [65, -10, 1.6], [65, -13.6, 1.4]],
        ['pasar-pon', [267, -6, 1.7], [262, -18, 2.65]],
        ['kafe', [129, -9, 1.57], [134, -19, 2.34]],
        ['batik', [-391, 8.4, 1.68], [-394, 21, 2.62]],
        ['buku', [-485, -17, 1.63], [-491, -31, 2.24]],
        ['kaca', [166, -16, 1.67], [181, -24, 2.15]],
        ['ruko', [162, -13, 1.56], [151, -24, 2.8]],
        ['senja', [163, -9.5, 1.6], [172, -15, 1.9], 1100],
        ['malam', [165, -10, 1.55], [168, -13.85, 1.4], 1220],
        ['jalan', [165, -2.1, 1.22], [210, -2, 2.5]],
        ['kopi', [136, -10.7, 1.64], [133, -19, 2.45]],
        ['kain', [-391, 14, 1.53], [-392, 22, 1.97], 1040],
        ['rak', [-492, -25, 1.6], [-498, -31, 1.52], 1090],
      ]
  for (const [name, eye, target, minute = 520] of views) {
    const stats = await p.evaluate(
      ([eye, target, minute]) => {
        const { cam, world, activity, climate } = journey
        climate.daylight.set(minute, 0, 20960)
        journey.step()
        const point = ([X, S, h]) => {
          const [x, z] = world.mainAt(X, S)
          return [x, h, z]
        }
        const [x, y, z] = point(eye)
        cam.position.set(x, y, z)
        cam.lookAt(...point(target))
        world.show(x, z, 1)
        activity(1, x, z, cam)
        journey.render()
        return journey.render()
      },
      [eye, target, minute],
    )
    console.log(name, JSON.stringify(stats))
    assert(stats.calls > 0 && stats.triangles > 0)
    if (shots) await p.screenshot({ path: shots + '/' + name + '.jpg', quality: 95 })
  }
}
