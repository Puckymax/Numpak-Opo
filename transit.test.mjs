import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeCrossing } from './src/crossings.mjs'
import { stationsOn, service, track, trainMotion, trainLength, coachPitch } from './src/transit-sim.mjs'

const road = (x, s = 0) => [x, s, 1, 0]
test('each stand needs a stopped becak and only awards one completed trip at its destination', () => {
  const trips = service(road)
  assert.equal(trips.points.length, 4)
  let completed = 0
  for (const point of trips.points) {
    const [x, z] = point.start,
      [u, v] = point.finish
    trips.act(x, z, 2, 0)
    trips.act(x, z + 9, 0, 0)
    assert.equal(trips.ride, null)
    trips.act(x, z, 0, 0)
    assert.equal(trips.ride, point)
    trips.act(x, z, 0, 0)
    trips.act(u, v, -1, 0)
    assert.equal(trips.ride, point)
    trips.act(u, v, 0, 0)
    assert.equal(trips.status(u, v, 0).count, ++completed)
    assert.equal(trips.ride, null)
    assert.notEqual(trips.status(x, z, 5).target, point)
    assert.equal(trips.status(x, z, 41).target, point)
  }
})
test('reset cancels the fare with no credit or cooldown', () => {
  const trips = service(road)
  trips.act(148, 0, 0, 0)
  assert.equal(trips.ride.end, 'Pasar Pon')
  trips.cancel()
  assert.equal(trips.status(148, 0, 1).count, 0)
  assert.equal(trips.status(148, 0, 1).label, 'Ngarsopuro')
})
test('rail interpolation follows Solo curves and preserves bogie spacing', () => {
  const rail = track(JSON.parse(readFileSync('assets/solo.json')).rails[0])
  for (let s = 26; s < rail.length - 26; s += 0.5) {
    const [x, z] = rail.at(s)
    assert.ok(Math.abs(rail.project(x, z).s - s) < 1e-6)
    const [u, v] = rail.at(s + coachPitch)
    assert.ok(Math.abs(Math.hypot(x - u, z - v) - coachPitch) < 0.05)
  }
})
const straight = track([
  [0, 7],
  [1000, 7],
])
function run(train, seconds, crossing, x = 850, z = 100) {
  for (let i = 0; i < seconds * 100; i++) {
    train.advance(0.01, x, z, 1)
    crossing?.update(0.01, [], x, z, 1)
  }
}
test('train brakes before a player and blocks the entire consist until it passes', () => {
  const train = trainMotion(straight, [], 100)
  run(train, 12, null, 132, 7)
  assert.ok(Math.abs(train.front - 130) < 0.1)
  assert.ok(train.blocks(129, 7, 1))
  assert.ok(train.blocks(131 - trainLength, 7, 1))
  assert.ok(!train.blocks(110, 2, 1))
  run(train, 13)
  assert.ok(!train.blocks(132, 7, 1))
})
test('walkers already on the zebra crossing have priority, then the train departs', () => {
  const c = makeCrossing(212, road, 0, 10.3)
  const train = trainMotion(straight, [c], 181)
  run(train, 5, c)
  assert.ok(c.inProgress)
  assert.ok(train.front <= 200)
  run(train, 14, c)
  assert.ok(train.front > 204 + trainLength)
  assert.ok(!c.inProgress)
})
test('walkers wait outside the track until the last carriage clears', () => {
  const c = makeCrossing(212 - 1, road, 0, 10.3)
  for (let i = 0; i < 2100; i++) c.update(0.01, [], 0, 0, 1)
  const train = trainMotion(straight, [c], 190)
  run(train, 6, c)
  assert.equal(c.inProgress, false)
  run(train, 4, c)
  assert.equal(c.inProgress, true)
})

const stops = [
  { name: 'Awal', s: 110 },
  { name: 'Tengah', s: 255 },
  { name: 'Akhir', s: 411 },
]
function railSeconds(t, seconds, control = 0) {
  for (let i = 0; i < seconds * 100; i++) {
    t.advance(0.01, 0, 0, 1, control)
    if (t.door > 0) assert.equal(t.speed, 0)
  }
}
test('cab interlock waits for exchange, closes, accelerates, coasts and brakes', () => {
  const t = trainMotion(straight, [], 0, stops)
  assert.ok(!t.board(2, 'driver'))
  assert.ok(t.board(0, 'driver'))
  assert.ok(!t.board(1, 'driver'))
  railSeconds(t, 2, 1)
  assert.equal(t.phase, 'Penumpang turun')
  railSeconds(t, 4, 1)
  assert.equal(t.phase, 'Penumpang naik')
  railSeconds(t, 2.5, 1)
  assert.ok(t.door > 0 && t.door < 1)
  assert.equal(t.front, 110)
  assert.ok(!t.leave())
  railSeconds(t, 5, 1)
  const powered = t.speed
  assert.ok(powered > 5)
  railSeconds(t, 1)
  assert.ok(t.speed < powered && t.speed > 5)
  assert.ok(!t.leave())
  railSeconds(t, 2, -2)
  assert.equal(t.speed, 0)
  assert.equal(t.door, 0)
  railSeconds(t, 20, 1)
  assert.equal(t.current, stops[1])
  assert.equal(t.front, 255)
  assert.ok(t.leave())
  assert.equal(t.role, null)
})
test('automatic ride serves each Solo platform and waits at the terminal', () => {
  const rail = track(JSON.parse(readFileSync('assets/solo.json')).rails[0])
  const stations = stationsOn(rail)
  const t = trainMotion(rail, [], 0, stations)
  t.board(0, 'passenger')
  const seen = new Set()
  for (let j = 0; j < 5000; j++) {
    railSeconds(t, 0.1, -2)
    if (t.current) seen.add(t.current.name)
  }
  assert.deepEqual([...seen], ['Purwosari', 'Sriwedari', 'Danar Hadi', 'Ngarsopuro', 'Pasar Pon', 'Gladag', 'Solo Kota'])
  assert.equal(t.phase, 'Stasiun akhir')
  assert.equal(t.speed, 0)
  assert.equal(t.door, 1)
  assert.ok(t.leave())
  railSeconds(t, 4)
  assert.ok(t.front > stations.at(-1).s)
})
test('role change in motion preserves position and does not bypass a crossing', () => {
  const c = makeCrossing(212, road, 0, 10.3)
  const t = trainMotion(straight, [c], 0, stops)
  t.board(0, 'passenger')
  railSeconds(t, 14)
  const start = t.front
  t.switchRole()
  assert.equal(t.role, 'driver')
  assert.equal(t.front, start)
  railSeconds(t, 17, 1)
  assert.equal(t.front, 200)
  assert.equal(t.speed, 0)
  for (let i = 0; i < 1500; i++) c.update(0.01, [], 500, 500, 1)
  t.switchRole()
  railSeconds(t, 11)
  assert.equal(t.current, stops[1])
})

test('every platform fits the full train along a straight section of track', () => {
  const rail = track(JSON.parse(readFileSync('assets/solo.json')).rails[0])
  let previous = 0
  for (const { name, s } of stationsOn(rail)) {
    assert.ok(s - previous > trainLength, name)
    const [x, z] = rail.at(s)
    const [u, v] = rail.at(s - trainLength)
    assert.ok(Math.abs(Math.hypot(x - u, z - v) - trainLength) < 0.01, name)
    previous = s
  }
})

test('the driver can hold at the platform and hand over departure to autopilot', () => {
  const t = trainMotion(straight, [], 0, stops)
  t.board(0, 'driver')
  railSeconds(t, 30)
  assert.equal(t.current, stops[0])
  assert.equal(t.door, 1)
  t.switchRole()
  railSeconds(t, 0.5)
  assert.equal(t.phase, 'Pintu menutup')
  assert.ok(!t.leave())
  railSeconds(t, 2)
  assert.equal(t.role, 'passenger')
  assert.ok(t.speed > 0)
})

test('Purwosari surface streets connect to the original avenue at the western seam', () => {
  const { west, roads, rails } = JSON.parse(readFileSync('assets/solo.json'))
  const connections = new Map()
  for (const [, , points] of [...west.roads, ...roads]) {
    for (const p of [points[0], points.at(-1)]) {
      if (!connections.has(String(p))) connections.set(String(p), new Set())
      for (const q of points) connections.get(String(p)).add(String(q))
    }
  }
  const reached = new Set(['-2605.1,-844.7'])
  for (const p of reached) for (const q of connections.get(p) ?? []) reached.add(q)
  assert(reached.has('-2640,-898') || reached.has('-2670,-898'))
  assert(reached.has('-1100,-383.4'))
  assert(reached.has('-985.1,-348.8'))
  assert(rails[0].every(([x], i, p) => i === 0 || p[i - 1][0] < x))
})

test('the full map projection and playable footprint agree on both sides of the join', async () => {
  const { inCity, overview, mapPoint } = await import('./src/map.mjs')
  for (const [x, z] of [[-2640, -898], [-1105, -385], [-1100, -383.4], [-1095, -380], [148, 0], [850, 300], [1210, 332.5], [1816, 602], [2050, 838]]) {
    const [u, v] = mapPoint(.5 + (x - overview.x) / overview.width, .5 + (z - overview.z) / overview.height)
    assert(Math.hypot(x - u, z - v) < 1e-6)
    assert(inCity(u, v))
  }
  for (const [x, z] of [[-2000, 0], [-965, -2010], [-2900, -500], [-1101, -200], [1210, -881], [1210, 890], [2111, 640]])
    assert(!inCity(x, z))
})

test('Sangkrah has street access from the old seam and a through track between two sidings', () => {
  const { east, rails } = JSON.parse(readFileSync('assets/solo.json'))
  const neighbours = new Map()
  for (const [, , points] of east.roads) {
    for (const p of points) {
      if (!neighbours.has(String(p))) neighbours.set(String(p), new Set())
      for (const q of points) neighbours.get(String(p)).add(String(q))
    }
  }
  const reached = new Set(['1210,332.5'])
  for (const p of reached) for (const q of neighbours.get(p) ?? []) reached.add(q)
  assert(reached.has('1812.7,606.6'))
  const [rail, north, south] = rails.map(track)
  const terminal = stationsOn(rail).at(-1)
  assert.equal(terminal.name, 'Solo Kota')
  for (let back = -3; back <= trainLength + 3; back++) {
    const point = rail.at(terminal.s - back)
    assert(north.project(...point).distance > 5.5)
    assert(south.project(...point).distance > 6.2)
  }
})

test('touching a landmark marker, access road or label always lands on the station side', async () => {
  const { stationShortcut, overview, mapPoint } = await import('./src/map.mjs')
  for (const [x, z, expected] of [
    [156, -1421, 'balapan'], [155, -1300, 'balapan'], [1815, 604, 'soloKota'], [1793, 634, 'soloKota'], [1760, 733, 'soloKota'],
    [-2640, -898, 'purwosari'], [-2640, -953, 'purwosari'], [-2620, -1025, 'purwosari'],
    [-1525, -1584, 'manahan'], [-1680, -1560, 'manahan'], [-1600, -1584, 'manahan'],
    [1855, 626, null], [850, 225, null],
  ]) {
    for (const width of [270, 320, 560, 680]) {
      const height = width * overview.height / overview.width
      const u = Math.round((.5 + (x - overview.x) / overview.width) * width) / width
      const v = Math.round((.5 + (z - overview.z) / overview.height) * height) / height
      assert.equal(stationShortcut(...mapPoint(u, v)), expected)
    }
  }
})

test('the striped Solo Kota apron clears the siding and follows the mapped building', async () => {
  const { stationPoint, stationApronEdge } = await import('./src/map.mjs')
  const { rails, east } = JSON.parse(readFileSync('assets/solo.json'))
  const siding = track(rails[1])
  for (let i = -18; i <= 18; i += .5)
    assert(siding.project(...stationPoint(i, stationApronEdge)).distance > 1.52)
  for(const [x,z] of [[-17.48,10.82],[17.48,10.82],[-3.98,23.73],[3.98,23.73]]) {
    const [u,v] = stationPoint(x,z)
    assert(east.station.some(([a,b]) => Math.hypot(a-u, b-v) < 1))
  }
})

function connectedPoints(paths, start) {
  const graph = new Map()
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const a = String(path[i - 1]), b = String(path[i])
      if (!graph.has(a)) graph.set(a, new Set())
      if (!graph.has(b)) graph.set(b, new Set())
      graph.get(a).add(b)
      graph.get(b).add(a)
    }
  }
  const seen = new Set([String(start)])
  for (const k of seen) for (const neighbor of graph.get(k) ?? []) seen.add(neighbor)
  return seen
}

test('Balapan forecourt connects through Monginsidi to the central street grid', () => {
  const { roads, north } = JSON.parse(readFileSync('assets/solo.json'))
  const reached = connectedPoints([...roads, ...north.roads].map(r => r[2]), [164.8, -1413.5])
  assert(reached.has('455.5,-880'))
  assert(reached.has('436.6,-794.5'))
  assert(north.roads.some(([name,,p]) => name === 'Jl. Monginsidi' && reached.has(String(p[0]))))
  assert.deepEqual(north.bridge[0], [170.4, -1432.7])
  assert.deepEqual(north.bridge.at(-1), [10.3, -1867.3])
})

test('Balapan yard links the west, east and north approaches independently of Batara Kresna', () => {
  const { rails, north } = JSON.parse(readFileSync('assets/solo.json'))
  const reached = connectedPoints(north.rails, [-980, -1278.1])
  for (const p of [[754, -1960], [1090, -1452.8], [1090, -1458], [-980, -1273.5]])
    assert(reached.has(String(p)), String(p))
  assert(!rails.flat().some(p => reached.has(String(p))))
  assert.deepEqual(north.platforms.map(([ref]) => ref).sort(), ['1','1;2','2;3','3;4','4','5','5;6','6;7','7;8'])
})

test('Balapan entrance matches the portico and the visit point is on the first platform', async () => {
  const { balapanPoint, atBalapan, onBalapanApron } = await import('./src/map.mjs')
  const { north } = JSON.parse(readFileSync('assets/solo.json'))
  for (const side of [-1, 1]) {
    const [x, z] = balapanPoint(side * 4.3, 7.7)
    assert(north.station.some(([u,v]) => Math.hypot(x-u,z-v) < .35))
  }
  assert(atBalapan(...balapanPoint(0, 21)))
  assert(onBalapanApron(...balapanPoint(1, -25.6)))
  assert(!onBalapanApron(...balapanPoint(0, -28)))
  assert(!atBalapan(-2640, -898))
  assert(!atBalapan(1804, 620))
})

test('Balapan walkers stay on the paved islands through both turns and avoid the next patrol', async () => {
  const { platformSpans, walkingLanes } = await import('./src/balapan-layout.mjs')
  const spans = platformSpans(JSON.parse(readFileSync('assets/solo.json')).north)
  for (const { ref, centres, z } of walkingLanes) {
    const platform = spans.find((p) => p.ref === ref)
    assert(Math.abs(z - platform.z) + 0.65 < platform.depth / 2)
    for (const [i, x] of centres.entries()) {
      assert(x - 16.65 > platform.start && x + 16.65 < platform.end, ref + ' at ' + x)
      if (i) assert(x - centres[i - 1] > 33.3)
    }
  }
})

test('Manahan connects the stadium loop to both stations and opens the old map seams', async () => {
  const { inCity, stadiumPoint, overview } = await import('./src/map.mjs')
  const city = JSON.parse(readFileSync('assets/solo.json'))
  const { manahan, north, west } = city
  const gate = stadiumPoint(0, 154).map(v => +v.toFixed(1))
  const paths = manahan.roads.map(r => r[2])
  const local = connectedPoints(paths, gate)
  for (const p of [[-1581.7, -1407.5], [-1497.3, -1764.1], [-980, -1549.3], [-1883.1, -1110]])
    assert(local.has(String(p)), String(p))
  const connected = connectedPoints([city, west, north, manahan].flatMap(d => d.roads.map(r => r[2])), gate)
  assert(connected.has('-2605.1,-844.7'))
  assert(connected.has('164.8,-1413.5'))
  for (const [x, z] of paths.flat()) {
    assert(inCity(x, z, 0), String([x, z]))
    assert(Math.abs(x - overview.x) < overview.width / 2 && Math.abs(z - overview.z) < overview.height / 2)
  }
  for (const [x, z] of [[-1050, -980], [-1101, -880], [-980, -1549.3], [-1883.1, -1110], [-1100, -1110]])
    assert(inCity(x, z, 18))
  for (const [x, z] of [[-1525, -2159], [-979, -1970], [-2830, -1980]]) assert(!inCity(x, z))
})

test('Manahan runners stay centred on all eight lanes through both bends and the lap seam', async () => {
  const { runnerAt, laneRadius, lapLength, halfStraight } = await import('./src/manahan-track.mjs')
  const { stadiumLocal } = await import('./src/map.mjs')
  for (let lane = 1; lane <= 8; lane++) {
    const lap = lapLength(lane)
    for (let i = 0; i <= 512; i++) {
      const d = lap * i / 512
      const [x, z, a, b] = runnerAt(lane, d)
      const [u, v] = stadiumLocal(x, z)
      const [nextX, nextZ] = runnerAt(lane, d + .01)
      assert(Math.abs(Math.hypot(u, Math.max(0, Math.abs(v) - halfStraight)) - laneRadius(lane)) < 1e-7)
      assert(Math.hypot(nextX - x - .01 * a, nextZ - z - .01 * b) < .000002)
    }
    assert.deepEqual(runnerAt(lane, 0), runnerAt(lane, lap))
  }
})

test('Gading connects both squares, Gladag and the three stations across the old seams', async () => {
  const { inCity, palacePoint, palaceLocal, overview } = await import('./src/map.mjs')
  const city = JSON.parse(readFileSync('assets/solo.json'))
  const { west, east, north, keraton } = city
  const gate = palacePoint(45, 675).map(v => +v.toFixed(1))
  const paths = keraton.roads.map(r => r[2])
  const local = connectedPoints(paths, gate)
  for (const p of [[642.3,1511.4], [861,770], [948.3,770], [419.4,770], [775.3,1434.2], [642.5,1169]])
    assert(local.has(String(p)), String(p))
  const all = connectedPoints([city, west, east, north, keraton].flatMap(d => d.roads.map(r => r[2])), gate)
  for (const p of [[938.1,625], [1041.5,296.4], [1812.7,606.6], [164.8,-1413.5], [-2605.1,-844.7]])
    assert(all.has(String(p)), String(p))
  for (const [x,z] of paths.flat()) {
    assert(inCity(x, z, 0))
    assert(Math.abs(x - overview.x) < overview.width / 2 && Math.abs(z - overview.z) < overview.height / 2)
    const [u,v] = palacePoint(...palaceLocal(x,z))
    assert(Math.hypot(x-u, z-v) < 1e-6)
  }
  for (const p of [[861,770], [948.3,770], [1210,821.4], [1210,849.6]]) assert(inCity(...p,18))
  for (const p of [[-1,820], [1200,1801], [1211,879]]) assert(!inCity(...p,0))
})

test('palace labels and arrival points select the same destination at small map sizes', async () => {
  const { palacePoint, palaceStops, palaceArea, overview, stationShortcut, mapPoint } = await import('./src/map.mjs')
  for (const { id, x, z, label: [left, bottom] } of palaceStops) {
    const start = palacePoint(x,z)
    assert.equal(palaceArea(...start).id, id)
    for (const [a,b] of [start, [left, bottom], [left + 445, bottom - 35]]) {
      for (const width of [260, 310, 500]) {
        const height = width * overview.height / overview.width
        const u = Math.round((.5 + (a - overview.x) / overview.width) * width) / width
        const v = Math.round((.5 + (b - overview.z) / overview.height) * height) / height
        assert.equal(stationShortcut(...mapPoint(u,v)), id)
      }
    }
  }
})

test('Pasar Gede joins Gladag to Sangkrah around the market and across both old edges', async () => {
  const { inCity, overview } = await import('./src/map.mjs')
  const city = JSON.parse(readFileSync('assets/solo.json'))
  const { pasarGede, east, keraton } = city
  const circle = [1251, -68]
  const paths = pasarGede.roads.map(r => r[2])
  const local = connectedPoints(paths, circle)
  for (const p of [[1210,-68.9], [1210,-62.5], [1291.7,-146.5], [1228.4,-84.3],
    [1323,-29], [1362.9,-126.9], [1440.2,230]]) assert(local.has(String(p)), String(p))
  const all = connectedPoints([city, pasarGede, east, keraton].flatMap(d => d.roads.map(r => r[2])), circle)
  for (const p of [[1052.1,285.4], [1812.7,606.6], [642.3,1511.4]]) assert(all.has(String(p)), String(p))
  for (const [x,z] of paths.flat()) {
    assert(inCity(x,z,0))
    assert(Math.abs(x - overview.x) < overview.width / 2 && Math.abs(z - overview.z) < overview.height / 2)
    if (x === 1210 || z === 230) assert(inCity(x,z,18))
  }
})

test('Pasar Gede market point, clock, map marker and shortcuts use one local frame', async () => {
  const { pasarPoint, pasarLocal, pasarHint, inPasar, pasarArrival } = await import('./src/pasar-layout.mjs')
  const { overview, mapPoint, stationShortcut } = await import('./src/map.mjs')
  const market = [1302.3, -95.2] // independent point from the municipal market distribution map
  assert.match(pasarHint(...market), /Jajanan Solo/)
  assert.equal(pasarHint(...pasarPoint(0,0)), 'Tugu Jam')
  for (const p of [market, pasarPoint(...pasarArrival), pasarPoint(0,0), pasarPoint(0,-89)]) {
    assert(inPasar(...p))
    const [x,z] = pasarPoint(...pasarLocal(...p))
    assert(Math.hypot(x-p[0],z-p[1]) < 1e-6)
  }
  for (const [x,z] of [market, pasarPoint(...pasarArrival), [1325,-58], [1630,-88]]) {
    for (const width of [260, 310, 500]) {
      const height = width * overview.height / overview.width
      const u = Math.round((.5 + (x - overview.x) / overview.width) * width) / width
      const v = Math.round((.5 + (z - overview.z) / overview.height) * height) / height
      assert.equal(stationShortcut(...mapPoint(u,v)), 'pasarGede')
    }
  }
})

test('Gembongan connects to Samratulangi through the two carriageways and back to old Solo', async () => {
  const { inCity, overview } = await import('./src/map.mjs')
  const city = JSON.parse(readFileSync('assets/solo.json'))
  const { heritage, west, manahan, north } = city
  const start = [-7158.2,-1626.2]
  const paths = heritage.roads.map(r => r[2])
  const reached = connectedPoints(paths, start)
  for (const p of [[-7111.8,-1675.6], [-7226.1,-1616.1], [-7353.6,-1325.8], [-7348,-1334.8], [-4508.4,-1379],
    [-3269.3,-1037.4], [-2830,-1077.5]]) assert(reached.has(String(p)), String(p))
  const all = connectedPoints([city,heritage,west,manahan,north].flatMap(d => d.roads.map(r => r[2])), start)
  for (const p of [[-2605.1,-844.7], [-1581.7,-1407.5], [164.8,-1413.5]]) assert(all.has(String(p)))
  for (const [x,z] of paths.flat()) {
    assert(inCity(x,z,0))
    assert(Math.abs(x-overview.x)<overview.width/2 && Math.abs(z-overview.z)<overview.height/2)
  }
  assert(inCity(-2830,-1077.5,18))
  assert(inCity(-7781,-1120,18))
})

test('Heritage service road, vestibule and shortcuts share the factory frame', async () => {
  const { heritagePoint, heritageLocal, heritageArrival, heritageHint } = await import('./src/heritage-layout.mjs')
  const { overview, mapPoint, stationShortcut } = await import('./src/map.mjs')
  const [u,v] = heritageLocal(-7158.2,-1626.2)
  assert(Math.hypot(u,v-12.5)<.1)
  assert.match(heritageHint(...heritagePoint(0,-4)), /Serambi/)
  for (const [x,z] of [heritagePoint(...heritageArrival), [-7158.2,-1626.2], heritagePoint(26,33)]) {
    const [a,b] = heritagePoint(...heritageLocal(x,z))
    assert(Math.hypot(x-a,z-b)<1e-6)
    for (const width of [260,310,500]) {
      const height = width*overview.height/overview.width
      const i = Math.round((.5+(x-overview.x)/overview.width)*width)/width
      const j = Math.round((.5+(z-overview.z)/overview.height)*height)/height
      assert.equal(stationShortcut(...mapPoint(i,j)), 'heritage')
    }
  }
})

test('Kartasura connects both carriageways, roundabout, terminal, market and ruins to Solo', async () => {
  const { inCity, overview } = await import('./src/map.mjs')
  const { kartasura, heritage } = JSON.parse(readFileSync('assets/solo.json'))
  const paths = kartasura.roads.map(r => r[2])
  const fromWest = connectedPoints(paths, [-7450.2,-1379.3])
  const fromSolo = connectedPoints([...paths,...heritage.roads.map(r=>r[2])], [-2830,-1077.5])
  for (const p of [[-7482.6,-1406.2],[-9181.9,-2159.5],[-9204.4,-2168.6],[-8769.2,-1937.2],
    [-9376.3,-2856.1],[-8981.3,-1173],[-9322.4,-2059.9],[-9404.8,-2802.2]]) {
    assert(fromWest.has(String(p)),String(p))
    assert(fromSolo.has(String(p)),String(p))
  }
  for (const [x,z] of paths.flat()) {
    assert(inCity(x,z,0))
    assert(Math.abs(x-overview.x)<overview.width/2 && Math.abs(z-overview.z)<overview.height/2)
    if (Math.abs(x+7780)<10 && Math.abs(z+1550)<25) assert(inCity(x,z,18))
  }
  assert(!inCity(-10381,-2180,0))
})

test('Kartasura markers and labels select the right destination on compact maps', async () => {
  const { overview, stationShortcut } = await import('./src/map.mjs')
  const { kartasuraStops, kartasuraArea } = await import('./src/kartasura-layout.mjs')
  for (const site of kartasuraStops) {
    const start = site.at(...site.arrival)
    assert.equal(kartasuraArea(...start),site)
    for (const [x,z] of [start,site.at(0,0),site.label]) {
      for (const width of [260,320,500,960]) {
        const scale = width/overview.width
        const round = (v,c,size) => Math.round((v-c+size/2)*scale)/scale+c-size/2
        assert.equal(stationShortcut(round(x,overview.x,overview.width),round(z,overview.z,overview.height)),site.id)
      }
    }
  }
})

test('Sukoharjo follows connected OSM edges all the way from Gading to Satya Negara', async () => {
  const { inCity } = await import('./src/map.mjs')
  const { southPoint, southView } = await import('./src/sukoharjo-layout.mjs')
  const { keraton, sukoharjo: south } = JSON.parse(readFileSync('assets/solo.json'))
  const network = new Set()
  for (const [, , points] of south.roads) {
    for (let i=0;i<points.length;i++) {
      const [x,z] = points[i]
      assert(inCity(x,z,0))
      const u = .5+(z-southView.z)/southView.width, v = .5-(x-southView.x)/southView.height
      assert(u>=0 && u<=1 && v>=0 && v<=1)
      const [a,b] = southPoint(u,v)
      assert(Math.hypot(x-a,z-b)<1e-6)
      if (i) network.add(points[i-1]+'|'+points[i])
    }
  }
  const connected = connectedPoints(keraton.roads.map(r=>r[2]), [861,770])
  assert(connected.has(String(south.spine[0])))
  assert.deepEqual(south.spine.at(-1), [2243,12416])
  let distance = 0
  for (let i=1;i<south.spine.length;i++) {
    const a = south.spine[i-1], b = south.spine[i]
    assert(network.has(a+'|'+b) || network.has(b+'|'+a))
    assert(inCity(...b,18))
    distance += Math.hypot(b[0]-a[0],b[1]-a[1])
  }
  assert(Math.abs(distance-11520.76)<.1)
  for (const p of [[531.4,1800],[950.4,1800],[-120,4700],[800,7200],[1790,10100]]) assert(inCity(...p,18))
  for (const p of [[-610,4900],[0,8000],[1620,12910]]) assert(!inCity(...p,0))
})

test('Southern labels, pins and arrival streets agree on small maps', async () => {
  const { southView, southPin, southShortcut, southArea, southStops } = await import('./src/sukoharjo-layout.mjs')
  const { roads, spine } = JSON.parse(readFileSync('assets/solo.json')).sukoharjo
  const reached = connectedPoints(roads.map(r => r[2]), spine[0])
  for (const site of southStops) {
    const [x,z] = site.at(...site.arrival)
    assert.equal(southArea(x,z),site)
    assert(roads.some(([,width,points]) => reached.has(String(points[0])) && points.some(([u,v],i) => {
      if (!i) return false
      const dx=points[i-1][0]-u, dz=points[i-1][1]-v
      const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(x-u-dx*t,z-v-dz*t)<width/2
    })),site.name)
    for (const [a,b] of [southPin(site),site.label,[site.label[0]+900,site.label[1]-100]]) {
      for (const width of [260,320,500,960]) {
        const scale = width/southView.width
        assert.equal(southShortcut(Math.round(a*scale)/width,Math.round(b*scale)/scale/southView.height),site.id)
      }
    }
  }
})

test('Wonogiri links Veteran, Nguter and Pemuda across each seam and river crossing', async () => {
  const { inCity } = await import('./src/map.mjs')
  const { projectWonogiri, wonogiriPoint, wonogiriView } = await import('./src/wonogiri-layout.mjs')
  const { sukoharjo, wonogiri } = JSON.parse(readFileSync('assets/solo.json'))
  const { spine, bridges } = wonogiri
  assert.deepEqual(spine[0],sukoharjo.spine.at(-1))
  assert.deepEqual(spine.at(-1),[11659.3,26981.2])
  const network = new Set()
  for (const [, , points] of [...sukoharjo.roads,...wonogiri.roads]) {
    for (let i=1;i<points.length;i++) network.add(points[i-1]+'|'+points[i])
  }
  for (const [, , points] of wonogiri.roads) for (const [x,z] of points) {
    assert(inCity(x,z,0))
    const [u,v] = projectWonogiri(x,z)
    const { width,height } = wonogiriView
    assert(u>=0 && u<=width && v>=0 && v<=height)
    const [a,b] = wonogiriPoint(u/width,v/height)
    assert(Math.hypot(x-a,z-b)<1e-6)
  }
  let distance=0
  for(let i=1;i<spine.length;i++) {
    const a=spine[i-1], b=spine[i]
    assert(network.has(a+'|'+b) || network.has(b+'|'+a))
    assert(inCity(...b,18),String(b))
    distance+=Math.hypot(a[0]-b[0],a[1]-b[1])
  }
  assert(Math.abs(distance-19296.83)<.1)
  const route = new Set(spine.map(String))
  assert.equal(bridges.filter(([,path])=>path.every(p=>route.has(String(p)))).length,9)
  const reached = connectedPoints(wonogiri.roads.map(r=>r[2]),[2707.1,12900])
  assert(reached.has('2699.6,12900'))
  assert(reached.has('11659.3,26981.2'))
})

test('All Wonogiri shortcuts land on roads connected to Nguter, including on compact screens', async () => {
  const { wonogiriStops, wonogiriView, wonogiriShortcut, wonogiriArea, projectWonogiri } =
    await import('./src/wonogiri-layout.mjs')
  const { roads } = JSON.parse(readFileSync('assets/solo.json')).wonogiri
  const reached = connectedPoints(roads.map(r=>r[2]), [2707.1,12900])
  for (const site of wonogiriStops) {
    const [x,z] = site.at(...site.arrival)
    assert.equal(wonogiriArea(x,z),site)
    assert(roads.some(([,width,points])=>reached.has(String(points[0])) && points.some(([u,v],i)=>{
      if(!i) return false
      const dx=points[i-1][0]-u, dz=points[i-1][1]-v
      const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(x-u-dx*t,z-v-dz*t)<width/2
    })),site.name)
    for(const [u,v] of [site.label,projectWonogiri(x,z),projectWonogiri(...site.at(0,0))]) {
      for(const width of [260,320,500,960]) {
        const height=width*wonogiriView.height/wonogiriView.width
        const col=Math.round(u/wonogiriView.width*width)/width
        const row=Math.round(v/wonogiriView.height*height)/height
        assert.equal(wonogiriShortcut(col,row),site.id)
      }
    }
  }
})
