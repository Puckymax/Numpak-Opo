// Render the actual garage models and lighting without loading city geometry.
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const output = process.env.SHOTS || 'screenshots/fleet'
mkdirSync(output, { recursive: true })
const main = readFileSync('src/main.js', 'utf8')
function section(begin, end) {
  const i = main.indexOf(begin),
    j = main.indexOf(end, i)
  assert(i >= 0 && j > i, begin)
  return main.slice(i, j)
}
const script = `
import * as T from 'three'
import { vehicle, fleet } from './vehicles'
import { transitBus } from './bus'
import { coach } from './transit'
import { texture, PI, sin, cos } from './world'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=.93
const cam={aspect:1.8}
renderer.setSize(1080,600)
const $=s=>document.querySelector(s)
window.start=async(ids)=>{
  const gt=ids.includes(0)?(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/gt.glb')).scene:null
  const vehicles=fleet.map((_,i)=>ids.includes(i)?vehicle(i,undefined,false,gt):{parts:{},g:new T.Group()})
  ${section('const studio = new T.Scene()', 'function inspect(')}
  ${section('function renderStudio()', 'function camera()')}
  // Frame one driving car at each end of the three-car train, so its
  // details are comparable in size to those of the garage vehicles.
  window.transport=(mode,rear)=>{
    markings.visible=false
    const rail=mode==='rail'
    const model=rail?coach(rear?2:0):transitBus(true)
    if(rail){
      model.bogies.forEach((bogie,i)=>{
        bogie.position.z=(i?1:-1)*5.66
        model.g.add(bogie)
      })
      model.doors(0)
    }
    model.g.traverse(o=>{if(o.name.includes('-passenger-'))o.visible=false})
    studio.add(model.g)
    const d=rail?21:12.4, yaw=rear?.95:-2.17, h=rail?2:1.54
    studioCam.aspect=cam.aspect
    studioCam.updateProjectionMatrix()
    studioCam.position.set(sin(yaw)*d,h+.23*d,cos(yaw)*d)
    studioCam.lookAt(0,h,0)
    studio.fog.near=d+7
    studio.fog.far=d+22
    renderer.render(studio,studioCam)
    studio.remove(model.g)
    return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  }
  window.take=(id,rear)=>{
    showVehicle(id)
    if(rear){spin=id===5?.84:-.84;lift=id===4?.52:.27}
    const {g,parts,wheels}=vehicles[id]
    renderStudio()
    if(id===6 || id===7){
      if(wheels.length!==6 || parts.steer.length!==2 || !parts.truckWheel)throw Error("incomplete truck")
    }
    if(id===5){
      const {boom,stick,hydraulics,tracks}=parts
      const shoes=g.children.find(o=>o.isInstancedMesh)
      const first=shoes.instanceMatrix.array.slice()
      tracks(.08)
      if(!first.some((v,i)=>v!==shoes.instanceMatrix.array[i]))throw Error('stationary track')
      tracks(-.08)
      for(let i=0;i<=20;i++){
        boom.rotation.x=-.224+i*(.66+.224)/20
        stick.rotation.x=-.28*boom.rotation.x
        hydraulics()
        g.updateMatrixWorld(true)
        const bucket=new T.Box3().setFromObject(stick,true)
        if(!(bucket.min.y>=0 && bucket.min.z>=-6.8)) throw Error('arm limits '+JSON.stringify(bucket))
      }
      boom.rotation.x=stick.rotation.x=0
      hydraulics()
      g.updateMatrixWorld(true)
    }
    const bounds=new T.Box3()
    g.traverseVisible(o=>{
      if(!o.isMesh || o.material.depthWrite===false)return
      if(o.isInstancedMesh){
        const transform=new T.Matrix4(), temp=new T.Box3()
        o.geometry.computeBoundingBox()
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,transform)
          bounds.union(temp.copy(o.geometry.boundingBox).applyMatrix4(transform.premultiply(o.matrixWorld)))
        }
        return
      }
      const v=o.geometry.attributes.position, p=new T.Vector3()
      for(let i=0;i<v.count;i++)bounds.expandByPoint(p.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld))
    })
    if(id!==5 && (bounds.max.x > fleet[id][4]+.17 || bounds.min.x < -fleet[id][4]-.17 ||
      bounds.max.z>fleet[id][3] || bounds.min.z < -fleet[id][3]))throw Error('vehicle footprint '+id)
    return {box:[...bounds.min.toArray(),...bounds.max.toArray()],wheels:wheels.length,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,jpg:renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
  }
}
`
const bundle = await build({
  stdin: { contents: script, resolveDir: process.cwd() + '/src' },
  bundle: true,
  write: false,
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<span id="showName"></span><span id="count"></span>',
      })
    if (/^\/assets\/[\w.-]+$/.test(path)) return route.fulfill({ path: '.' + path })
    return route.fulfill({ status: 204 })
  })
  await page.goto('http://fleet.test/')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const ids =
    process.env.MODELS === 'transit'
      ? []
      : (process.env.MODELS || '0,1,2,3,4,5,6,7,8,9,10,11,12,13').split(',').map(Number)
  await page.evaluate((ids) => window.start(ids), ids)
  if (!process.env.MODELS || process.env.MODELS === 'transit') {
    for (const mode of ['bus', 'rail'])
      for (const rear of [false, true]) {
        const jpg = await page.evaluate(([mode, rear]) => transport(mode, rear), [mode, rear])
        writeFileSync(
          output + '/' + mode + (rear ? '-belakang' : '-depan') + '.jpg',
          Buffer.from(jpg, 'base64'),
        )
        assert.deepEqual(errors, [])
      }
  }
  for (const id of ids)
    for (const rear of process.env.FRONT ? [false] : [false, true]) {
      const { jpg, box, calls, triangles, wheels } = await page.evaluate(([i, r]) => take(i, r), [id, rear])
      writeFileSync(output + '/' + id + (rear ? '-belakang' : '-depan') + '.jpg', Buffer.from(jpg, 'base64'))
      if (!rear) console.log(id, calls, triangles, wheels, box.map((v) => v.toFixed(3)).join(' '))
      assert(box.every(Number.isFinite) && box[1] > -0.09 && box[4] > 0.1)
      assert.deepEqual(errors, [])
    }
} finally {
  await browser.close()
}
