import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { track } from './src/transit-sim.mjs'
import data from './src/batara-data.json' with { type: 'json' }

const city = JSON.parse(readFileSync('assets/solo.json'))
const tail = track(data.route)
test('3K • every ordered OSM centreline vertex connects to the Sangkrah seam', () => {
  const osm = JSON.parse(gunzipSync(readFileSync('batara-osm.json.gz')))
  const paths = new Map(osm.elements.filter(e=>e.type==='way').map(e=>[e.id,e]))
  const reach = new Set()
  for(const key of data.ways){
    const w = paths.get(key)
    assert.equal(w.tags.railway,'rail')
    assert(!w.tags.service)
    if (reach.size) assert(reach.has(w.nodes[0]) || reach.has(w.nodes.at(-1)))
    for (const n of w.nodes) reach.add(n)
  }
  assert.deepEqual(city.rails[0].at(-1),data.route[0])
  assert.equal(data.gates.length,78)
  for(const [x,z,w,a,b] of data.gates){
    assert(tail.project(x,z).distance<.01)
    assert(Math.abs(Math.hypot(a,b)-1)<.001 && w>0)
  }
  assert(Math.abs(tail.length-31808.68)<.1)
  for(const {distance,outline} of data.stations){
    const [x,z]=tail.at(distance)
    assert(outline.some(([u,v])=>Math.hypot(x-u,z-v)<21))
    const [a,b]=tail.at(distance-29), [c,d]=tail.at(distance+29)
    assert(Math.hypot(a-c,b-d)>57.99)
  }
})
